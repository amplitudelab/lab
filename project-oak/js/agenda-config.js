/* Onde ficam as datas da agenda: banco Supabase (objetos oak_agenda*, ver agenda-backend.sql).
   A chave "anon" abaixo é pública por desenho (qualquer visitante a vê no navegador) e só deixa LER a agenda.
   Quem grava é a função oak_agenda_salvar, que exige a chave privada do painel; essa chave NÃO está aqui
   (o banco guarda só o hash dela). Com url vazia, o site usa agenda.json (só leitura). */
window.OAK_AGENDA = {
  url: 'https://ozregdgphaxkxumsujys.supabase.co',
  anon: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96cmVnZGdwaGF4a3h1bXN1anlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMzMzYyODcsImV4cCI6MjEwODkxMjI4N30.GOM4h9IMmAzY3ZIdoYbx6Vs7JZed2RKL8cy3xAx1TkY',
};
