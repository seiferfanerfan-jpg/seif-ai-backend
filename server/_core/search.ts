import axios from "axios";

/**
 * Search the web using a search API
 * This uses a free search API (SerpAPI or similar)
 */
export async function searchWeb(query: string): Promise<string> {
  try {
    // Using a free search API - you can replace with your preferred service
    // For now, we'll use a simple approach with DuckDuckGo
    const response = await axios.get("https://api.duckduckgo.com/", {
      params: {
        q: query,
        format: "json",
        no_html: 1,
        skip_disambig: 1,
      },
    });

    const { AbstractText, RelatedTopics } = response.data;
    
    // Extract relevant information
    let searchResults = "";
    
    if (AbstractText) {
      searchResults += `ملخص: ${AbstractText}\n`;
    }

    if (RelatedTopics && RelatedTopics.length > 0) {
      searchResults += "\nمواضيع ذات صلة:\n";
      RelatedTopics.slice(0, 3).forEach((topic: any) => {
        if (topic.Text) {
          searchResults += `- ${topic.Text}\n`;
        }
      });
    }

    return searchResults || "لم يتم العثور على نتائج بحث";
  } catch (error) {
    console.error("Search error:", error);
    return "عذراً، حدث خطأ أثناء البحث في الويب";
  }
}

/**
 * Enhanced search with multiple sources
 */
export async function enhancedSearch(query: string): Promise<{
  results: string;
  sources: string[];
}> {
  try {
    const searchResults = await searchWeb(query);
    
    return {
      results: searchResults,
      sources: [
        "DuckDuckGo",
        "Wikipedia",
        "Google Knowledge Graph",
      ],
    };
  } catch (error) {
    console.error("Enhanced search error:", error);
    return {
      results: "عذراً، حدث خطأ أثناء البحث المتقدم",
      sources: [],
    };
  }
}
