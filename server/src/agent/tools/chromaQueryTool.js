import { z } from 'zod';
import { queryCollection, getStats as getChromaStats } from '../../services/chromaService.js';

export const chromaQueryToolDefinition = {
  name: 'query_org_context',
  description: 'Queries the organization context stored in ChromaDB. Can search across policy documents, historical claims, insured assets, and hazard data collections to retrieve relevant context for risk assessment.',
  inputSchema: z.object({
    collection: z.enum(['policy_documents', 'historical_claims', 'insured_assets', 'hazard_data']).describe('ChromaDB collection to query'),
    query: z.string().describe('Natural language query to search for relevant context'),
    nResults: z.number().min(1).max(20).optional().describe('Number of results to return'),
  }),
};

export async function chromaQueryToolCallback({ collection, query, nResults }) {
  try {
    const results = await queryCollection(collection, query, nResults || 5);
    const stats = await getChromaStats();
    return JSON.stringify({
      results: {
        documents: results.documents?.[0] || [],
        metadatas: results.metadatas?.[0] || [],
        distances: results.distances?.[0] || [],
      },
      stats: {
        totalEmbeddings: stats.totalEmbeddings,
        lastUpdated: stats.lastUpdated,
      },
    });
  } catch (err) {
    return JSON.stringify({ error: err.message, results: { documents: [], metadatas: [] } });
  }
}
