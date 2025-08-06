//Modulos externos

const inquirer = require("inquirer");
const chalk = require("chalk");

//Modulos internos

const fs = require("fs");
const { type } = require("os");
const { errorMonitor } = require("events");

operation() //Funcao para executar as operações

function operation() 
{  //Aqui criamos a função da operação com o inquirer
  inquirer.prompt([
      {
        type: "list", //Tipo do prompt
        name: "action", //Nome para podermos manipularmos
        message: "O que voce deseja fazer??", //A mensagem
        choices:     //O que queremos fazer
        [
          "Criar Conta",
          "Consultar Saldo",
          "Depositar",
          "Sacar",
          "Transferir Saldo",
          "Sair",
        ],         
      },
    ])
    .then((answer) => {
        const action = answer['action']     //Estamos pegando a resposta do menu e jogando para o then(então), e executando algo

        if(action == 'Criar Conta')    //Se a resposta do menu escolhida for ('Criar Conta'), executará a função de criar conta
        {
            createAccount()
        } 
        else if(action == 'Depositar')    
        {
            deposit()
        } 
        else if(action == 'Consultar Saldo')
        {
            getAccountBalance()
        } 
        else if(action == 'Sacar')
        {
            withdraw() //Sacar em ingles
        }
        else if(action == 'Transferir Saldo')
        {
            transferBalance()
        }
        else if(action == 'Sair')
        {
            console.log(chalk.bgBlue.black('Obrigado por usar o Accounts!'))
            process.exit()  //Encerrar a execução do sistema.
        }

    }).catch((err) => console.log(err));    //Se der erro nas respostas, mostra o erro no terminal
}

// create an account    
function createAccount() 
{         //1 seria as perguntas para criar a conta, e só assim a criação da conta realmente
    console.log(chalk.bgGreen.black('Parabens por escolher o nosso banco!'))
    console.log(chalk.green('Defina as opções da sua conta a seguir: '))

    buildAccount()  //Chamando a função de constuir de fato a conta
}

//Criação da conta realmente.
function buildAccount() 
{   
    
    inquirer.prompt([   //Prompt com inquirer para digitarmos o nome da conta
        {
         name: 'accountName',   //Nome do prompt
         message: 'Digite um nome para sua conta: ',    //Mensagem
        }]).then(answer => {                //Pega a resposta e guarda na variavel de accountName
            const accountName = answer['accountName']
            console.info(accountName)

            if(!fs.existsSync('accounts'))      //Se o nosso 'banco de dados' não existe, ele é criado
            {
                fs.mkdirSync('accounts')    //Cria a pasta account (contas)
            }

            if(fs.existsSync(`accounts/${accountName}.json`))   //Se na pasta account, na variavel de accountName ja tem um arquivo com o nome da conta, mostra a mensagem de erro.
            {
                console.log(chalk.bgRed.black('Esta conta ja está criada, crie com outro nome!'))
                buildAccount()      //Se ja existe o nome, volta para a função de pedir o nome da conta.
                return //Se tenho um erro, encerra as ações e chamar o buildAccount novamente
            }

            fs.writeFileSync(`accounts/${accountName}.json`, '{"balance": 0}', function (err) {  //Criamos o arquivo com o nome da conta, com um string de saldo, e criamos uma função de erro.
                console.log(err)    
            })

            console.log(chalk.green("Parabens, a sua conta foi criada!!"))  //Mostra uma mensagem de conta criada
            operation() //E volta para a operação escolhida para ficar em um ciclo.

         }).catch((err) => console.log(err))
}

//add an amount to user account
function deposit()
{
    inquirer.prompt([
        {
            name: 'accountName',
            message: 'Qual o nome da sua conta?',
        }]).then((answer) => {
            const accountName = answer['accountName']

            // verify if account exists
            if(!checkAccount(accountName))      //Se essa função retorna falso, volta para pedir o nome
            {
                return deposit()
            }

            inquirer.prompt([{
                name: 'amount',
                message: 'Quanto voce deseja depositar?',
            }]).then((answer) => {

                const amount = answer['amount'] //Pega a resposta e guarda na variavel

                //add an amount
                addAmount(accountName, amount)  //Chama a função de adiconar valor e manda os parametros
                operation() //Chama a função de operação para voltar nas opções


            }).catch(err => console.log(err))


        }).catch(err => console.log(err))

}

function checkAccount(accountName)  //Funcao para verificar se existe a conta 
{
    if(!fs.existsSync(`accounts/${accountName}.json`))  //Verifica se existe o arquivo com o nome da conta.json na pasta accounts
    {
        console.log(chalk.bgRed.black('Esta conta não existe, tente novamente!'))   
        return false    //Retorna false
    }

    return true //Retorna true
}

function addAmount(accountName, amount)     //Função de adicionar o valor, recebendo como parametros o nome da conta e o valor, onde desejamos pegar a conta, lendo o arquivo na função abaixo
{
    const accountData = getAccount(accountName)

    if(!amount)     //Se não colocar nenhum valor, dará erro
    {
        console.log(chalk.red('Ocorreu um erro, tente novamente'))
        return deposit()
    }

    accountData.balance = parseFloat(amount) + parseFloat(accountData.balance)  //Conta para adicionar o valor, somando o saldo atual com o adicional

    fs.writeFileSync(`accounts/${accountName}.json`, JSON.stringify(accountData), function(err) {console.log(err)})  //Escrevemos no arquivo com writeFile, e transformamos o JSON em texto para escrever no arquivo.

    console.log(chalk.green(`Foi depositado o valor de ${amount} na sua conta`))
}

function getAccount(accountName)        //Função de ler os arquivos e achar o arquivo com o nome da conta digitado
{
    const accountJSON = fs.readFileSync(`accounts/${accountName}.json`, {encoding: 'utf8', flag:'r',})    //Le os arquivos de contas, com o nome digitado, e altera o enconding dele pegando em UTF-8 (padrao com acento), e flag r (dizendo que so queremos ler o arquivo)

    return JSON.parse(accountJSON)      //O arquivo vem em arquivo de texto, e aqui transformamos em JSON (objeto JavaScript)
}

//show account balance
function getAccountBalance()
{
    inquirer.prompt([{
        name: 'accountName',
        message: 'Qual o nome da sua conta? '
    }
    ]).then((answer) => 
    {
        const accountName = answer['accountName']

        //verify if account exists
        if(!checkAccount(accountName))  //Se nao tiver conta cm o nome informado
        {
            return getAccountBalance()
        }

        const accountData = getAccount(accountName)

        console.log(chalk.bgBlue.black(`Olá, o saldo da sua conta é ${accountData.balance}`))

        operation()
    }).catch(err => console.log(err)) 

}

//withdraw an amount from user account
function withdraw()
{
    inquirer.prompt([
        {
            name: 'accountName',
            message: 'Qual o nome da sua conta?'
        }]).then((answer) => 
        {
            const accountName = answer['accountName']

            if(!checkAccount(accountName))
            {
                return withdraw()   //Se o nome da conta não existe, fala pro usuario digitar o nome novamente
            }

            inquirer.prompt([{
                name: 'amount',
                message: 'Quanto voce deseja sacar?'
            }]).then((answer) => {
                const amount = answer['amount']

                removeAmount(accountName, amount)

            }).catch(err => console.log(err))

        }).catch(err => console.log(err))
}

function removeAmount(accountName, amount)
{
    const accountData = getAccount(accountName) //Recebendo a conta em JSON

    if(!amount)     //Se o usuario nao digitou um  valor.
    {
        console.log(chalk.bgRed.black('Ocorreu um erro, tente novamente mais tarde!'))
        return withdraw()
    }

    if(accountData.balance < amount) //Se o valor da conta for menor do que eu tirar.
    {
        console.log(chalk.bgRed.black('Valor indisponível!'))
        return withdraw()
    }

    accountData.balance = parseFloat(accountData.balance) - parseFloat(amount)

    fs.writeFileSync(`accounts/${accountName}.JSON`, JSON.stringify(accountData), function(err) {console.log(err)})

    console.log(chalk.green(`Foi realizado um saque de R$${amount} da sua conta!`))
    operation()


}

function transferBalance() {
    inquirer.prompt([
        {
            name: 'accountName',
            message: 'Qual o nome da sua conta? ',
        }
    ]).then((answer) => {
        const accountName = answer['accountName']

        if (!checkAccount(accountName)) {
            console.log(chalk.red('Conta não encontrada!'))
            return transferBalance()
        }

        inquirer.prompt([
            {
                name: 'amount',
                message: 'Quanto deseja transferir?'
            }
        ]).then((answer) => {
            const amount = parseFloat(answer['amount'])

            if (isNaN(amount) || amount <= 0) {
                console.log(chalk.red('Valor inválido!'))
                return transferBalance()
            }

            const accountData = getAccount(accountName)

            if (amount > accountData.balance) {
                console.log(chalk.red('Saldo insuficiente!'))
                return transferBalance()
            }

            // Pergunta pela conta de destino
            inquirer.prompt([
                {
                    name: 'accountDestiny',
                    message: 'Para qual conta deseja enviar o valor?'
                }
            ]).then((answer) => {
                const accountDestiny = answer['accountDestiny']

                if (!checkAccount(accountDestiny)) {
                    console.log(chalk.red('Conta de destino não encontrada!'))
                    return transferBalance()
                }

                howMuch(accountName, accountDestiny, amount)
            }).catch(err => console.log(err))

        }).catch(err => console.log(err))
    }).catch(err => console.log(err))
}

function howMuch(accountName, accountDestiny, amount) {
    const accountData = getAccount(accountName)
    const destinyData = getAccount(accountDestiny)

    // Atualiza os saldos
    accountData.balance -= amount
    destinyData.balance += amount

    // Salva os novos valores
    fs.writeFileSync(`accounts/${accountName}.json`, JSON.stringify(accountData))
    fs.writeFileSync(`accounts/${accountDestiny}.json`, JSON.stringify(destinyData))

    console.log(chalk.green(`Transferência de R$${amount.toFixed(2)} realizada com sucesso!`))
    operation()
}


