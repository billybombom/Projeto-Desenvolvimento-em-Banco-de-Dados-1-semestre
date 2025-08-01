// CONFIG DO MEU SERVIDOR EXPRESS
const express = require('express')
const app = express()

//LIB MOMENT JS PARA FORMATAÇÃO DE DATA NO BANCO DE DADOS
const moment = require('moment')

//CONFIGURAÇÕES PARA RENDERIZAR CONTEUDOS ESTÁTICOS COMO IMAGENS
const path = require('path')
app.use(express.static(path.join(__dirname, 'public')))

// CONFIGURAÇÃO DO MEU QUERY BUILDER KNEX JS
const knex = require('knex')
const knexfile = require('./knexfile')
const conexaoBD = knex(knexfile)

// CONFIGURAÇÃO DO MEU TEMPLATE ENGINE (HANDLEBARS)
const handlebars = require('express-handlebars')
app.engine('handlebars', handlebars.engine())
app.set('view engine', 'handlebars')
app.set('views', './views')

// CONFIGURAÇÃO DO BODY PARSER
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

// FUNÇÃO PARA CRIAR NOSSA TABELA MYSQL PELO KNEX JS
async function criarTabela() {
  try {
    await conexaoBD.schema.createTable('pessoas', (tabela) => {
      
      tabela.increments('id')
      tabela.string('nome')
      tabela.string('sobrenome')
      tabela.integer('idade')
      tabela.date('dateNascimento')
      tabela.string('email')
      tabela.string('cargo')
      tabela.decimal('salario')
      
      console.log('TABELA SQL CRIADA COM SUCESSO NO BANCO DE DADOS');
    })
  } catch (error) {
    console.log(`ERRO AO CRIAR A TABELA NO BANCO DE DADOS ERRO: ${error}`)
  }
}

//CHAMANDO A MINHA FUNÇÃO PARA CRIAR A TABELA 
//criarTabela()

//FUNÇÃO PARA RENDERIZAR MINHA PÁGINA DE APRESENTAÇÃO
app.get('/apresent',(req,res)=>{
  res.render('apresent')
})

// ROTAS PARA RENDERIZAÇÃO DA MINHA PÁGINA E FUNÇÃO PARA CADASTRO
app.get('/add',(req,res)=>{
  res.render('add')
})
app.post('/add',async (req,res)=> {
  const dados_cadastrais = {
    nome: req.body.nome,
    sobrenome: req.body.sobrenome,
    idade: req.body.idade,
    dateNascimento: req.body.dateNascimento,
    email: req.body.email,
    cargo: req.body.cargo,
    salario: req.body.salario
}

try{
  await conexaoBD('pessoas').insert(dados_cadastrais)
  res.redirect('/dashboard')
}catch(error){
  console.log(error)
}
})

//FUNÇÃO PARA VISUALIZAR TODOS OS DADOS CADASTRADOS NO BANCO
app.get('/dashboard',async function consultarDados(req,res) {
  try{
    const selectDados = await conexaoBD('pessoas')

    //ENVIANDO A DATA FORMATADA PARA O FRONT USANDO A LIB MOMENT JS
    const dataFormatada = selectDados.map((dado)=>{
      return{
        ...dado, dateNascimento: moment(dado.dateNascimento).format('DD/MM/YYYY')
      }
    })
    res.render('index',{selectDados:dataFormatada})
  }catch(error){
    console.log('Erro ao consultar dados')
  }
})

//FUNÇÃO PARA EDITAR AS INFORMAÇÕES DE UM CADASTRADO
app.get('/cadastros/edit/:id',async(req,res)=>{
  const {id} = req.params
  const dados = {
    nome: req.body.nome,
    sobrenome: req.body.sobrenome,
    idade: req.body.idade,
    dateNascimento: req.body.dateNascimento,
    email: req.body.email,
    cargo: req.body.cargo,
    salario: req.body.salario
  }
  const dadoSelecionado = await conexaoBD('pessoas').where({id}).first()
  if(!dadoSelecionado){
    return res.status(400).send('Cadastro não encontrado')
  }
  res.render('edit',{dadoSelecionado})
})

app.post('/cadastros/edit/:id',async(req,res)=>{
  const {id} = req.params
  const dados = {
    nome: req.body.nome,
    sobrenome: req.body.sobrenome,
    idade: req.body.idade,
    dateNascimento: req.body.dateNascimento,
    email: req.body.email,
    cargo: req.body.cargo,
    salario: req.body.salario
  }

  try{
    await conexaoBD('pessoas').where({id}).update(dados)
    res.redirect('/dashboard')
  }catch(error){
    console.log(error)
  }

})

//ROTA PARA EXCLUSÃO DE UM CADASTRADO
app.post('/excluirCadastrado/:id',async(req,res)=>{
  const {id} = req.params
  try{
    const dadoSelecionado = await conexaoBD('pessoas').where({id}).delete()
    if(dadoSelecionado){
      console.log(`Cadastrado com o id: ${id} foi excluída`)
      res.redirect('/dashboard')
    }else{
      console.log('Erro ao deletar cadastrado')
    }
  }catch(error){
    console.log('Erro ao deletar cadastrado')
  }
})

// INICIALIZAÇÃO DO MEU SERVIDOR EXPRESS
app.listen(9091, () => {
  console.log('Servidor rodando na porta: 9091')
});


