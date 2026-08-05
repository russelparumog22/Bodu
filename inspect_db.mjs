const supabaseUrl = 'https://guvvqyfnwtphzalonmzo.supabase.co';
const supabaseAnonKey = 'sb_publishable_JrnQ4OJ9IfGqEwrr7q19xA_yiTAU6d-';

async function inspect() {
  console.log("Fetching users from public.users...");
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/users?select=*&order=created_at.desc`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`
      }
    });
    
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`HTTP ${res.status}: ${errText}`);
    }
    
    const data = await res.json();
    console.log("Registered users in public.users:", data);
  } catch (error) {
    console.error("Error fetching users:", error);
  }
}

inspect();

