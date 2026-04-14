const chaveApi = 'DEMO_KEY';
const urlApi = 'https://api.nasa.gov/planetary/apod';

const formularioBusca = document.getElementById('formularioBusca');
const campoData = document.getElementById('data');
const mensagem = document.getElementById('mensagem');
const resultado = document.getElementById('resultado');
const corpoTabela = document.getElementById('corpoTabela');

mostrarTabela();

formularioBusca.addEventListener('submit', async function (evento) {
  evento.preventDefault();

  const data = campoData.value;

  if (!validarData(data)) {
    mensagem.textContent = 'Escolha uma data válida antes de buscar.';
    return;
  }

  mensagem.textContent = 'Buscando dados...';

  const dados = await buscarDadosDaNasa(data);

  if (!dados) {
    mensagem.textContent = 'Não foi possível buscar os dados.';
    return;
  }

  mostrarResultado(dados);
  salvarNoHistorico(dados);
  mostrarTabela();
  mensagem.textContent = 'Consulta salva com sucesso.';
  formularioBusca.reset();
});

/**
 * Verifica se a data foi preenchida.
 * @param {string} data Data escolhida no formulário.
 * @returns {boolean} Retorna true se a data for válida.
 */
function validarData(data) {
  if (data === '') {
    return false;
  }

  return true;
}

/**
 * Busca os dados da API da NASA usando a data informada.
 * @param {string} data Data usada na consulta.
 * @returns {Promise<object|null>} Retorna os dados da NASA ou null em caso de erro.
 */
async function buscarDadosDaNasa(data) {
  try {
    const resposta = await fetch(`${urlApi}?api_key=${chaveApi}&date=${data}`);
    const dados = await resposta.json();
    return dados;
  } catch (erro) {
    return null;
  }
}

/**
 * Mostra os dados principais da consulta na tela.
 * @param {object} dados Dados recebidos da API.
 * @returns {void} Não retorna nada.
 */
function mostrarResultado(dados) {
  const autor = dados.copyright ? dados.copyright : 'Não informado';

  resultado.innerHTML = `
    <div class="cartao-resultado">
      <p><strong>Título:</strong> ${dados.title}</p>
      <p><strong>Data:</strong> ${dados.date}</p>
      <p><strong>Tipo:</strong> ${dados.media_type}</p>
      <p><strong>Autor:</strong> ${autor}</p>
      <p><strong>Explicação:</strong> ${dados.explanation}</p>
      ${dados.media_type === 'image' ? `<img src="${dados.url}" alt="${dados.title}">` : `<a href="${dados.url}" target="_blank">Abrir vídeo</a>`}
    </div>
  `;
}

/**
 * Salva os dados da consulta no localStorage.
 * @param {object} dados Dados recebidos da API.
 * @returns {void} Não retorna nada.
 */
function salvarNoHistorico(dados) {
  const historico = pegarHistorico();

  const item = {
    data: dados.date,
    titulo: dados.title,
    tipo: dados.media_type,
    autor: dados.copyright ? dados.copyright : 'Não informado'
  };

  historico.push(item);
  localStorage.setItem('historicoNasa', JSON.stringify(historico));
}

/**
 * Pega o histórico salvo no navegador.
 * @returns {Array} Retorna a lista salva no localStorage.
 */
function pegarHistorico() {
  const historicoSalvo = localStorage.getItem('historicoNasa');

  if (!historicoSalvo) {
    return [];
  }

  return JSON.parse(historicoSalvo);
}

/**
 * Mostra o histórico salvo dentro da tabela.
 * @returns {void} Não retorna nada.
 */
function mostrarTabela() {
  const historico = pegarHistorico();
  corpoTabela.innerHTML = '';

  for (let i = 0; i < historico.length; i++) {
    const linha = document.createElement('tr');

    linha.innerHTML = `
      <td>${historico[i].data}</td>
      <td>${historico[i].titulo}</td>
      <td>${historico[i].tipo}</td>
      <td>${historico[i].autor}</td>
      <td><button class="botao-excluir" onclick="excluirItem(${i})">Excluir</button></td>
    `;

    corpoTabela.appendChild(linha);
  }
}

/**
 * Exclui um item do histórico pelo índice.
 * @param {number} indice Posição do item dentro da lista.
 * @returns {void} Não retorna nada.
 */
function excluirItem(indice) {
  const historico = pegarHistorico();
  historico.splice(indice, 1);
  localStorage.setItem('historicoNasa', JSON.stringify(historico));
  mostrarTabela();
}
