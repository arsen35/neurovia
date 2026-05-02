import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://npobvfzkqnhrxbwlwlpz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5wb2J2ZnprcW5ocnhid2x3bHB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2ODU3MDAsImV4cCI6MjA5MzI2MTcwMH0.lNySZZ1c6iCJUgllNTxV_3b52KUKi2YlaeQG14u9QRY';

export const supabase = createClient(supabaseUrl, supabaseKey);