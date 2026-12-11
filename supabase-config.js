
// ==================================
// ProcureHub - Supabase Configuration
// ==================================

// 1. Supabase Project Credentials
const SUPABASE_URL = "https://eylmbzqveggepegzchiu.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_HlPrYf-HfQn2QYqy6E_SWw_YnbPg26G";

// 2. Create Supabase Connection
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

console.log("ProcureHub Supabase initialized!");

// 3. Test Supabase Connection
async function testSupabaseConnection() {

    const { data, error } = await supabaseClient
        .from("vendors")
        .select("*");

    if (error) {
        console.error(
            "Connection or database error:",
            error.message
        );
    } else {
        console.log(
            "Supabase working successfully!",
            data
        );
    }
}

// 4. Run Connection Test
testSupabaseConnection();
