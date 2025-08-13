const http = require('http');
const fs = require('fs');
const crypto = require('crypto');
const readline = require('readline');

const PORTA = 3000;

const HPST = `http://localhost:${PORTA}`;0

function gerarHash(tamanho = 6){
    return crypto.randomBytes(tamanho).toString('base64url').slice(0, tamanho);
}


function lerBanco(){
    try {
     return JSON.parse(fs.readFileSync('urls.json', 'utf-8'));
        
    } catch  {
        return {};
    }
}


function salvarBanco(banco){
    fs.writeFileSync('urls.json', JSON.stringify(banco, null, 2), 'utf-8');
}


const server = http.createServer((req, res) => {

    const banco = lerBanco();

    if(req.method === 'GET' && req.url === '/'){

        const hase = req.url.slice(1);

        if(banco[hase]){
            res.writeHead(301, {Location: banco[hase]});
            res.end();
        }else{
            res.writeHead(404, {'Content-Type': 'text/plain'});
            res.end('URL não encontrada');
        }
    }else{
       res.writeHead(200, {'Content-Type': 'text/html'});
       res.end('<h1> Servidor de URL Curta </h1><p>Use o terminal para encurtar URLs');
    }

})

server.listen(PORTA, () => {
    console.log(`Servidor rodando em ${HPST}`);

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });


    function perguntar(){
        rl.question('Digite a URL para encurtar: ', (url) => {
            if(url.toLowerCase() === 'sair'){
                console.log('Servidor encerrado.');
                rl.close();
                server.close();
                return
                
            }

            if(!url.startsWith('http')){
                console.log('URL inválida. Deve começar com http ou https.');
                perguntar();
                return
            }


            const banco = lerBanco();
            const hash = gerarHash();

            banco[hash] = url;
            salvarBanco(banco);

            console.log(`URL encurtada: ${HPST}/${hash}`);
            perguntar();
            
        });
    }
    perguntar();
})
