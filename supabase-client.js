// Ensure Supabase SDK is loaded in HTML: <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

let supabase;

function initSupabase() {
    if (!window.SUPABASE_CONFIG || window.SUPABASE_CONFIG.url.includes('your-project-url')) {
        console.warn('Supabase not configured. Please update config.js');
        return null;
    }
    if (!supabase) {
        supabase = window.supabase.createClient(window.SUPABASE_CONFIG.url, window.SUPABASE_CONFIG.key);
    }
    return supabase;
}

const db = {
    // Hostels
    async getHostels() {
        const client = initSupabase();
        if (!client) return []; // Fallback or empty

        const { data, error } = await client
            .from('hostels')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching hostels:', error);
            return [];
        }
        return data;
    },

    async getHostelById(id) {
        const client = initSupabase();
        if (!client) return null;

        const { data, error } = await client
            .from('hostels')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching hostel:', error);
            return null;
        }
        return data;
    },

    async createHostel(hostel) {
        const client = initSupabase();
        const { data, error } = await client
            .from('hostels')
            .insert([hostel])
            .select();

        if (error) throw error;
        return data;
    },

    async deleteHostel(id) {
        const client = initSupabase();
        const { error } = await client
            .from('hostels')
            .delete()
            .eq('id', id);
        if (error) throw error;
    },

    // Bookings
    async createBooking(booking) {
        const client = initSupabase();
        const { data, error } = await client
            .from('bookings')
            .insert([booking])
            .select();

        if (error) throw error;
        return data;
    },

    async getBookings() {
        const client = initSupabase();
        // Join with hostels to get hostel name
        const { data, error } = await client
            .from('bookings')
            .select('*, hostels(name)')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async updateBookingStatus(id, status) {
        const client = initSupabase();
        const { error } = await client
            .from('bookings')
            .update({ status })
            .eq('id', id);
        if (error) throw error;
    },

    // Auth
    async signIn(email, password) {
        const client = initSupabase();
        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });
        if (error) throw error;
        return data;
    },

    async signOut() {
        const client = initSupabase();
        const { error } = await client.auth.signOut();
        if (error) throw error;
    },

    async getUser() {
        const client = initSupabase();
        if (!client) return null;
        const { data: { user } } = await client.auth.getUser();
        return user;
    }
};
