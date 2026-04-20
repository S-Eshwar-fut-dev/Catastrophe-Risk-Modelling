import config from '../config/index.js';

let client = null;
const collections = {};

async function getClient() {
  if (client) return client;
  try {
    const { ChromaClient } = await import('chromadb');
    client = new ChromaClient({ path: config.chromaUrl });
    await client.heartbeat();
    console.log('[ChromaDB] Connected to', config.chromaUrl);
    return client;
  } catch (err) {
    console.warn('[ChromaDB] Connection failed, using in-memory fallback:', err.message);
    client = createInMemoryClient();
    return client;
  }
}

function createInMemoryClient() {
  const store = {};
  return {
    heartbeat: async () => ({ status: 'in-memory' }),
    getOrCreateCollection: async ({ name }) => {
      if (!store[name]) {
        store[name] = { documents: [], ids: [], metadatas: [], embeddings: [] };
      }
      const col = store[name];
      return {
        name,
        add: async ({ ids, documents, metadatas, embeddings }) => {
          col.ids.push(...ids);
          col.documents.push(...documents);
          if (metadatas) col.metadatas.push(...metadatas);
          if (embeddings) col.embeddings.push(...embeddings);
        },
        query: async ({ queryTexts, nResults }) => {
          const n = Math.min(nResults || 5, col.documents.length);
          return {
            ids: [col.ids.slice(0, n)],
            documents: [col.documents.slice(0, n)],
            metadatas: [col.metadatas.slice(0, n)],
            distances: [col.ids.slice(0, n).map(() => Math.random())],
          };
        },
        get: async () => ({
          ids: col.ids,
          documents: col.documents,
          metadatas: col.metadatas,
        }),
        count: async () => col.ids.length,
        delete: async ({ ids }) => {
          ids.forEach((id) => {
            const idx = col.ids.indexOf(id);
            if (idx > -1) {
              col.ids.splice(idx, 1);
              col.documents.splice(idx, 1);
              col.metadatas.splice(idx, 1);
            }
          });
        },
      };
    },
    listCollections: async () => Object.keys(store).map((name) => ({ name })),
  };
}

export async function getCollection(name) {
  if (collections[name]) return collections[name];
  const c = await getClient();
  const collection = await c.getOrCreateCollection({ name });
  collections[name] = collection;
  return collection;
}

export async function addDocuments(collectionName, { ids, documents, metadatas }) {
  const collection = await getCollection(collectionName);
  await collection.add({ ids, documents, metadatas });
  return { success: true, count: ids.length };
}

export async function queryCollection(collectionName, queryText, nResults = 5) {
  const collection = await getCollection(collectionName);
  return collection.query({ queryTexts: [queryText], nResults });
}

export async function getCollectionData(collectionName) {
  const collection = await getCollection(collectionName);
  return collection.get();
}

export async function getStats() {
  const c = await getClient();
  const collectionList = await c.listCollections();
  const stats = { totalCollections: collectionList.length, collections: {} };
  for (const col of collectionList) {
    const collection = await getCollection(col.name || col);
    const count = await collection.count();
    stats.collections[col.name || col] = { count };
  }
  stats.totalEmbeddings = Object.values(stats.collections).reduce((s, c) => s + c.count, 0);
  stats.lastUpdated = new Date().toISOString();
  return stats;
}

export async function initializeCollections() {
  await getCollection('insured_assets');
  await getCollection('policy_documents');
  await getCollection('historical_claims');
  await getCollection('hazard_data');
  console.log('[ChromaDB] Collections initialized');
}
