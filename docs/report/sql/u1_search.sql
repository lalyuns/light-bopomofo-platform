SELECT e.entry_id, w.text, e.bopomofo, e.frequency, s.name AS source
  FROM lexicon_entries e JOIN words w USING (word_id) JOIN sources s USING (source_id)
 WHERE e.status = 'active' AND initials(e.bopomofo) LIKE 'ㄍㄌ' || '%'
 ORDER BY e.frequency DESC LIMIT 50;
