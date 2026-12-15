const crypto = require('crypto');
const weaviate = require('@weaviate/node').default;

const COLLECTION_NAME = 'rag';

let clientPromise = null;

/**
 * Connect to Weaviate Cloud using credentials from environment variables.
 * Reuses a single client instance across requests.
 */
async function getWeaviateClient() {
    if (clientPromise) {
        return clientPromise;
    }

    const clusterUrl = process.env.WEAVIATE_URL;
    const apiKey = process.env.WEAVIATE_API_KEY;

    if (!clusterUrl || !apiKey) {
        throw new Error('Missing WEAVIATE_URL or WEAVIATE_API_KEY in environment variables.');
    }

    clientPromise = weaviate
        .connectToWeaviateCloud(clusterUrl, {
            authCredentials: new weaviate.ApiKey(apiKey),
        })
        .catch((err) => {
            clientPromise = null;
            throw err;
        });

    return clientPromise;
}

/**
 * Ensure the `rag` collection exists with self-provided vectors and cosine distance.
 */
async function ensureRagCollection(client) {
    // Check both raw and Weaviate-capitalized names to avoid duplicate creation errors.
    const exists =
        (await client.collections.exists(COLLECTION_NAME)) ||
        (await client.collections.use(COLLECTION_NAME).exists());

    if (exists) {
        return client.collections.use(COLLECTION_NAME);
    }

    return client.collections.create({
        name: COLLECTION_NAME,
        vectorizers: weaviate.configure.vectors.selfProvided({
            vectorIndexConfig: weaviate.configure.vectorIndex.hfresh({
                distanceMetric: weaviate.configure.vectorDistances.COSINE,
            }),
        }),
        properties: [
            {
                name: 'text',
                dataType: weaviate.configure.dataType.TEXT,
            },
            {
                name: 'documentId',
                dataType: weaviate.configure.dataType.TEXT,
            },
            {
                name: 'fileName',
                dataType: weaviate.configure.dataType.TEXT,
            },
            {
                name: 'chunkIndex',
                dataType: weaviate.configure.dataType.INT,
            },
        ],
    });
}

/**
 * Map chunkEmbeddings entries into Weaviate batch objects while preserving
 * each chunk's text, metadata, and externally supplied embedding vector.
 */
function mapChunksToWeaviateObjects(chunkEmbeddings, { documentId, fileName }) {
    if (!Array.isArray(chunkEmbeddings)) {
        throw new TypeError('chunkEmbeddings must be an array.');
    }
    if (!documentId || typeof documentId !== 'string') {
        throw new Error('documentId must be a non-empty string.');
    }
    if (!fileName || typeof fileName !== 'string') {
        throw new Error('fileName must be a non-empty string.');
    }

    return chunkEmbeddings.map((item, index) => {
        if (
            !item ||
            typeof item.text !== 'string' ||
            !Array.isArray(item.embedding) ||
            item.embedding.length === 0
        ) {
            throw new Error(`Invalid chunk embedding item at index ${index}.`);
        }

        return {
            id: crypto.randomUUID(),
            properties: {
                text: item.text,
                documentId,
                fileName,
                chunkIndex: index,
            },
            vectors: item.embedding,
        };
    });
}

/**
 * Store precomputed chunk embeddings in the Weaviate `rag` collection
 * and verify that insertion succeeded.
 */
async function storeChunkEmbeddings(chunkEmbeddings, metadata) {
    const objects = mapChunksToWeaviateObjects(chunkEmbeddings, metadata);

    const client = await getWeaviateClient();
    const ragCollection = await ensureRagCollection(client);

    if (objects.length === 0) {
        return {
            collection: COLLECTION_NAME,
            insertedCount: 0,
            uuids: [],
        };
    }

    const result = await ragCollection.data.insertMany(objects);

    if (result.hasErrors) {
        const errorDetails = Object.entries(result.errors)
            .map(([idx, errObj]) => `index ${idx}: ${errObj.message}`)
            .join('; ');
        throw new Error(`Weaviate batch insert failed: ${errorDetails}`);
    }

    const insertedUuids = Object.values(result.uuids);
    if (insertedUuids.length !== objects.length) {
        throw new Error(
            `Weaviate insert verification failed: expected ${objects.length} objects, got ${insertedUuids.length}.`
        );
    }

    const verified = await ragCollection.data.exists(insertedUuids[0]);
    if (!verified) {
        throw new Error(
            `Weaviate insert verification failed: object ${insertedUuids[0]} not found after insert.`
        );
    }

    return {
        collection: COLLECTION_NAME,
        insertedCount: insertedUuids.length,
        uuids: insertedUuids,
    };
}

/**
 * Query the `rag` collection in Weaviate for the nearest chunks to a query embedding.
 */
async function querySimilarChunks(queryEmbedding, { limit = 1, documentId } = {}) {
    if (!Array.isArray(queryEmbedding) || queryEmbedding.length === 0) {
        throw new Error('queryEmbedding must be a non-empty array.');
    }

    const client = await getWeaviateClient();
    const ragCollection = await ensureRagCollection(client);

    const queryOptions = {
        limit,
        returnProperties: ['text', 'documentId', 'fileName', 'chunkIndex'],
        returnMetadata: ['distance'],
    };

    if (documentId) {
        queryOptions.filters = ragCollection.filter
            .byProperty('documentId')
            .equal(documentId);
    }

    const result = await ragCollection.query.nearVector(queryEmbedding, queryOptions);
    return result.objects;
}

/**
 * Close the cached Weaviate client connection if initialized.
 */
async function closeWeaviateClient() {
    if (!clientPromise) {
        return;
    }

    const client = await clientPromise;
    clientPromise = null;
    await client.close();
}

module.exports = {
    COLLECTION_NAME,
    getWeaviateClient,
    ensureRagCollection,
    mapChunksToWeaviateObjects,
    storeChunkEmbeddings,
    querySimilarChunks,
    closeWeaviateClient,
};
