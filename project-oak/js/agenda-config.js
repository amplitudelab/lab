/* Onde ficam as datas da agenda.
   - url e chave pública (anon/publishable) do banco: vão aqui depois que o banco for criado. A chave pública
     é feita para ficar no navegador; ela só deixa LER a agenda. Quem escreve é a função agenda_salvar,
     que exige a chave privada do painel (nunca fica no repositório).
   - Com url vazia, o site e o painel usam o arquivo agenda.json (só leitura). */
window.OAK_AGENDA = { url: '', anon: '' };
