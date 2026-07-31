// Supabase Configuration & Realtime Sync - Sumit Sharma Portfolio

const SUPABASE_URL = "https://meunotosnhjvjkmhvfrx.supabase.co";
const SUPABASE_KEY = "sb_publishable_Fie0KJ22ZMmeqRJ_8njV0w_xlzx8ile";
let supabaseClient = null;
let isSupabaseConnected = false;

// Initialize Supabase Client
try {
  if (window.supabase && SUPABASE_URL && SUPABASE_KEY) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    isSupabaseConnected = true;
    console.log("⚡ Supabase Client initialized for project:", SUPABASE_URL);
  }
} catch (e) {
  console.warn("Supabase initialization error:", e);
}

/**
 * Fetch portfolio data from Supabase DB table
 */
async function loadFromSupabase() {
  if (!isSupabaseConnected || !supabaseClient) return null;

  try {
    const { data, error } = await supabaseClient
      .from('portfolio')
      .select('data')
      .eq('id', 'sumit_portfolio_data')
      .single();

    if (error) {
      console.warn("Supabase fetch notice (table may need creation in Supabase SQL editor):", error.message);
      return null;
    }

    if (data && data.data) {
      console.log("⚡ Loaded portfolio data live from Supabase!");
      return data.data;
    }
  } catch (err) {
    console.error("Failed to load from Supabase:", err);
  }
  return null;
}

/**
 * Save portfolio data to Supabase DB table
 */
async function saveToSupabase(portfolioData) {
  if (!isSupabaseConnected || !supabaseClient) return false;

  try {
    const { error } = await supabaseClient
      .from('portfolio')
      .upsert({
        id: 'sumit_portfolio_data',
        data: portfolioData,
        updated_at: new Date().toISOString()
      });

    if (error) {
      console.error("Supabase save error:", error.message);
      return false;
    }

    console.log("⚡ Saved portfolio changes live to Supabase Database!");
    return true;
  } catch (err) {
    console.error("Supabase upsert exception:", err);
    return false;
  }
}
