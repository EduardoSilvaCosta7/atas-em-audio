USE meeting_audio;

INSERT IGNORE INTO users (id, name, email, password_hash)
VALUES (1, 'Pessoa de exemplo', 'demo@example.invalid', '$2b$12$B/aSGXFnIS4GB0l0JFNudu3iBPiA0vMAqjGNiibi./uELSi6Vwcki');

INSERT IGNORE INTO meetings (id, owner_id, title, description, meeting_date)
VALUES
  (1, 1, 'Reuniao de planejamento', 'Definicao das tarefas da semana', '2026-08-03'),
  (2, 1, 'Reuniao de revisao', 'Acompanhamento das tarefas', '2026-08-10');

INSERT IGNORE INTO recordings (id, meeting_id, file_name, mime_type, audio_data)
VALUES (1, 1, 'exemplo.wav', 'audio/wav', X'524946463400000057415645666d74201000000001000100401f0000401f000001000800646174611000000080808080808080808080808080808080');
