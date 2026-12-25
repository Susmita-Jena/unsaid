import { supabase } from './supabase'
export async function fetchNotes() {
  const { data, error } = await supabase.from('notes').select('id,text,cat,created_at,hearts,reports')
    .order('created_at', { ascending: false }).limit(80)
  if (error) throw error
  return data
}
export async function addNote(text, cat) {
  const { error } = await supabase.from('notes').insert({ text, cat })
  if (error) throw error
}
export const heartNote = (id) => supabase.rpc('heart_note', { note_id: id })
export const reportNote = (id) => supabase.rpc('report_note', { note_id: id })
