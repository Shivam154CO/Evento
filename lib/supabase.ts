import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rawabbftcbftmtdbxlxx.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJhd2FiYmZ0Y2JmdG10ZGJ4bHh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA4NzU0NTIsImV4cCI6MjA4NjQ1MTQ1Mn0.Dci1NKjhVR4NMhx7SkSdmgeCh1yNeA2QM5pSbXwxlMQ'

export const supabase = createClient(supabaseUrl, supabaseKey)
