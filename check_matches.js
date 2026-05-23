import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wszkhamoeehgmdgvoird.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzemtoYW1vZWVoZ21kZ3ZvaXJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNTMzNTYsImV4cCI6MjA5NDYyOTM1Nn0.80rNpyR8KRemGd6fGclf_V2RSvqCwrwSYIwK9qnl4mE';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkMatches() {
  const { data, error } = await supabase.from('matches').select('*');
  console.log('Matches count:', data?.length);
  console.log('Matches data:', data);
  if (error) console.error('Error:', error);
}

checkMatches();
