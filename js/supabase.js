
/* =========================================
   FASHION HOUSE - SUPABASE CONNECTION
========================================= */

const SUPABASE_URL = "https://lzdeybcfuzfpnxyldzkr.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fjT71lLlSFTBFTXa5y_9DQ_-yqjf5BX";

// Create Supabase connection
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("Fashion House Supabase connection initialized.");
