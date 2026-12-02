Projeto 2 

Consulta Meteorológica

Site para pesquisar uma cidade e ver o clima atual e a previsão dos próximos 5 dias. Os dados vêm da API pública Open-Meteo. Projeto prático do curso de Desenvolvimento Front-end.

Autora: Daniele Sant'Anna Vaz

Funcionalidades:
- Pesquisa de cidades pelo nome, com lista de resultados para escolher a localidade certa
- Clima atual: temperatura, condição do tempo, vento, sensação térmica e umidade
- Previsão de 5 dias, com temperatura mínima, máxima e probabilidade de chuva
- Lista de cidades favoritas, salva no navegador e mantida ao atualizar a página
- Mensagens de carregamento, erro e cidade não encontrada

Como funciona:
A consulta é feita em duas etapas. Primeiro, o nome da cidade é enviado à API de geocodificação, que retorna as localidades e suas coordenadas. Depois, a latitude e a longitude da cidade escolhida são usadas para buscar o clima e a previsão.

Tecnologias:
- HTML
- CSS
- JavaScript (fetch, async/await, DOM e localStorage)
- Open-Meteo (API de clima)
- Font Awesome (ícones)

Estrutura do projeto:
consulta-meteorologica/
- index.html
-  style.css
-  script.js

Como executar:
Baixe ou clone esse repositório.
Abra o arquivo index.html no navegador.

É preciso ter conexão com a internet. Não é necessário criar chave de API.

Créditos:
Dados meteorológicos por Open-Meteo.
