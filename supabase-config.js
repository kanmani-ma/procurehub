async function testSupabaseConnection() {
    const { data, error } = await supabase
        .from("vendors")
        .select("*");

    if (error) {
        console.error("Connection or database error:", error.message);
    } else {
        console.log("Supabase working successfully!", data);
    }
}

testSupabaseConnection();
