SELECT s.name AS source,
       count(DISTINCT e.entry_id) AS entries,
       count(r.report_id) AS reports,
       round(1000.0 * count(r.report_id) / count(DISTINCT e.entry_id), 2) AS per_thousand,
       count(r.report_id) FILTER (WHERE r.kind = 'wrong_reading') AS wrong_reading,
       count(r.report_id) FILTER (WHERE r.kind = 'not_word') AS not_word,
       count(r.report_id) FILTER (WHERE r.kind = 'offensive') AS offensive,
       round(100.0 * count(r.report_id) FILTER (WHERE r.status = 'resolved')
             / nullif(count(r.report_id) FILTER (WHERE r.status <> 'open'), 0), 1) AS resolved_pct
  FROM sources s
  JOIN lexicon_entries e USING (source_id)
  LEFT JOIN reports r USING (entry_id)
 GROUP BY s.source_id
 ORDER BY per_thousand DESC;
