export interface TestCase {
  description: string;
  code: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  exampleCode?: string;
  taskDescription: string;
  hint: string;
  testCases: TestCase[];
  defaultCode: string;
}

export interface Module {
  id: string;
  title: string;
  difficulty: string;
  lessons: Lesson[];
}

export const curriculum: Module[] = [
  {
    id: "m1",
    title: "Variáveis & Tipos",
    difficulty: "Iniciante",
    lessons: [
      {
        id: "l1",
        title: "Declarando com `let`",
        description:
          "A palavra-chave `let` declara uma variável que pode ter seu valor alterado ao longo do programa. É a forma moderna e recomendada de declarar variáveis em JavaScript quando você precisa reatribuir valores.",
        exampleCode: `let nome = "Maria";
console.log(nome); // "Maria"

nome = "João";
console.log(nome); // "João"`,
        taskDescription:
          "Declare uma variável chamada `cidade` usando `let` e atribua a ela o valor `\"São Paulo\"`. Em seguida, declare uma variável chamada `populacao` usando `let` e atribua a ela o número `12300000`.",
        hint: "Use `let nome = valor;` para declarar e inicializar uma variável. Strings usam aspas duplas ou simples.",
        testCases: [
          {
            description: "cidade deve ser igual a \"São Paulo\"",
            code: "cidade === \"São Paulo\"",
          },
          {
            description: "populacao deve ser igual a 12300000",
            code: "populacao === 12300000",
          },
        ],
        defaultCode: `// Declare suas variáveis aqui
`,
      },
      {
        id: "l2",
        title: "Declarando com `const`",
        description:
          "`const` declara uma constante — um valor que não pode ser reatribuído após a declaração. Use `const` sempre que o valor não precisar mudar: deixa o código mais seguro e fácil de entender.",
        exampleCode: `const PI = 3.14159;
console.log(PI); // 3.14159

// PI = 3; // Erro! Não é possível reatribuir uma constante`,
        taskDescription:
          "Declare uma constante chamada `PAIS` com o valor `\"Brasil\"` e uma constante chamada `CODIGO_PAIS` com o valor `55`.",
        hint: "Use `const NOME = valor;`. Por convenção, constantes globais são escritas em MAIÚSCULAS com underline.",
        testCases: [
          {
            description: "PAIS deve ser igual a \"Brasil\"",
            code: "PAIS === \"Brasil\"",
          },
          {
            description: "CODIGO_PAIS deve ser igual a 55",
            code: "CODIGO_PAIS === 55",
          },
        ],
        defaultCode: `// Declare suas constantes aqui
`,
      },
      {
        id: "l3",
        title: "Tipo string",
        description:
          "Strings representam texto em JavaScript. Você pode declará-las com aspas simples (`'`), aspas duplas (`\"`) ou crases (template literals). Strings têm uma propriedade `length` que indica quantos caracteres elas contêm.",
        exampleCode: `const saudacao = "Olá, mundo!";
console.log(saudacao.length); // 11

const linguagem = 'JavaScript';
console.log(linguagem.length); // 10`,
        taskDescription:
          "Declare uma variável `produto` com o valor `\"Notebook\"` e uma variável `marca` com o valor `\"Dell\"`. Em seguida, declare uma variável `totalCaracteres` que contém a soma dos comprimentos (`length`) das duas strings.",
        hint: "Acesse o número de caracteres de uma string com `.length`. Some os dois comprimentos com o operador `+`.",
        testCases: [
          {
            description: "produto deve ser igual a \"Notebook\"",
            code: "produto === \"Notebook\"",
          },
          {
            description: "marca deve ser igual a \"Dell\"",
            code: "marca === \"Dell\"",
          },
          {
            description: "totalCaracteres deve ser igual a 12 (8 + 4)",
            code: "totalCaracteres === 12",
          },
        ],
        defaultCode: `// Declare produto, marca e totalCaracteres
`,
      },
      {
        id: "l4",
        title: "Tipo number",
        description:
          "JavaScript usa um único tipo `number` para inteiros e decimais (ponto flutuante). Você pode realizar operações aritméticas diretamente: `+`, `-`, `*`, `/` e `%` (resto da divisão).",
        exampleCode: `const preco = 49.90;
const quantidade = 3;
const total = preco * quantidade;
console.log(total); // 149.7`,
        taskDescription:
          "Declare uma variável `preco` com o valor `29.90`, uma variável `quantidade` com o valor `4`, e uma variável `desconto` com o valor `10`. Calcule o `totalFinal` como `(preco * quantidade) - desconto`.",
        hint: "Use parênteses para garantir a ordem das operações: `(preco * quantidade) - desconto`.",
        testCases: [
          {
            description: "preco deve ser igual a 29.90",
            code: "preco === 29.90",
          },
          {
            description: "quantidade deve ser igual a 4",
            code: "quantidade === 4",
          },
          {
            description: "desconto deve ser igual a 10",
            code: "desconto === 10",
          },
          {
            description: "totalFinal deve ser igual a 109.6",
            code: "Math.abs(totalFinal - 109.6) < 0.001",
          },
        ],
        defaultCode: `// Declare preco, quantidade, desconto e calcule totalFinal
`,
      },
      {
        id: "l5",
        title: "Tipo boolean",
        description:
          "Booleanos representam dois estados: `true` (verdadeiro) ou `false` (falso). São usados em condições, comparações e controle de fluxo do programa.",
        exampleCode: `const chovendo = true;
const sol = false;

console.log(chovendo); // true
console.log(typeof chovendo); // "boolean"`,
        taskDescription:
          "Declare uma variável `maiorDeIdade` com o valor `true` e uma variável `possuiCarteira` com o valor `false`. Em seguida, declare `podeCondurzir` como o resultado da expressão `maiorDeIdade && possuiCarteira`.",
        hint: "O operador `&&` (E lógico) retorna `true` apenas quando AMBOS os valores são `true`.",
        testCases: [
          {
            description: "maiorDeIdade deve ser true",
            code: "maiorDeIdade === true",
          },
          {
            description: "possuiCarteira deve ser false",
            code: "possuiCarteira === false",
          },
          {
            description: "podeCoudurzir deve ser false (true && false = false)",
            code: "podeCondurzir === false",
          },
        ],
        defaultCode: `// Declare maiorDeIdade, possuiCarteira e calcule podeCondurzir
`,
      },
      {
        id: "l6",
        title: "O operador `typeof`",
        description:
          "`typeof` é um operador que retorna uma string indicando o tipo de um valor. Retorna `\"string\"`, `\"number\"`, `\"boolean\"`, `\"undefined\"`, `\"object\"` ou `\"function\"`. É muito útil para depurar e validar valores.",
        exampleCode: `console.log(typeof "hello");   // "string"
console.log(typeof 42);        // "number"
console.log(typeof true);      // "boolean"
console.log(typeof undefined); // "undefined"`,
        taskDescription:
          "Declare três variáveis: `tipoTexto` recebendo o resultado de `typeof \"aprender\"`, `tipoNumero` recebendo `typeof 100`, e `tipoBooleano` recebendo `typeof false`.",
        hint: "`typeof valor` retorna uma string como `\"string\"`, `\"number\"` ou `\"boolean\"`. Não esqueça as aspas quando comparar.",
        testCases: [
          {
            description: "tipoTexto deve ser \"string\"",
            code: "tipoTexto === \"string\"",
          },
          {
            description: "tipoNumero deve ser \"number\"",
            code: "tipoNumero === \"number\"",
          },
          {
            description: "tipoBooleano deve ser \"boolean\"",
            code: "tipoBooleano === \"boolean\"",
          },
        ],
        defaultCode: `// Use typeof para descobrir os tipos
let tipoTexto;
let tipoNumero;
let tipoBooleano;
`,
      },
      {
        id: "l7",
        title: "Concatenação de strings",
        description:
          "Strings podem ser unidas com o operador `+` (concatenação) ou com template literals usando crases e `${}`. Template literals são mais legíveis quando há múltiplas variáveis.",
        exampleCode: `const nome = "Ana";
const idade = 25;

// Concatenação com +
const frase1 = "Meu nome é " + nome + " e tenho " + idade + " anos.";

// Template literal
const frase2 = \`Meu nome é \${nome} e tenho \${idade} anos.\`;

console.log(frase1); // Meu nome é Ana e tenho 25 anos.
console.log(frase2); // Meu nome é Ana e tenho 25 anos.`,
        taskDescription:
          "Declare `primeiroNome` com `\"Carlos\"` e `sobrenome` com `\"Souza\"`. Crie `nomeCompleto` concatenando as duas com um espaço entre elas. Crie `apresentacao` usando template literal: `\"Olá, eu sou Carlos Souza!\"`.",
        hint: "Para concatenar com espaço: `primeiroNome + \" \" + sobrenome`. Para template literal: `` `Olá, eu sou ${nomeCompleto}!` ``.",
        testCases: [
          {
            description: "nomeCompleto deve ser \"Carlos Souza\"",
            code: "nomeCompleto === \"Carlos Souza\"",
          },
          {
            description: "apresentacao deve ser \"Olá, eu sou Carlos Souza!\"",
            code: "apresentacao === \"Olá, eu sou Carlos Souza!\"",
          },
          {
            description: "typeof nomeCompleto deve ser \"string\"",
            code: "typeof nomeCompleto === \"string\"",
          },
        ],
        defaultCode: `const primeiroNome = "Carlos";
const sobrenome = "Souza";

// Declare nomeCompleto e apresentacao
`,
      },
      {
        id: "l8",
        title: "Conversão: string → number",
        description:
          "Dados recebidos de formulários chegam como strings. Para fazer cálculos, é preciso converter para número usando `Number()`, `parseInt()` (inteiro) ou `parseFloat()` (decimal). `Number()` é a conversão mais direta.",
        exampleCode: `const strInteiro = "42";
const strDecimal = "3.14";

console.log(Number(strInteiro));    // 42
console.log(parseInt(strInteiro));  // 42
console.log(parseFloat(strDecimal)); // 3.14
console.log(Number("abc"));         // NaN (Not a Number)`,
        taskDescription:
          "Dado `const entrada = \"150\"`, converta para número usando `Number()` e guarde em `valorNumerico`. Converta `\"3.75\"` usando `parseFloat()` e guarde em `preco`. Some os dois em `total`.",
        hint: "`Number(\"150\")` retorna `150` (número). `parseFloat(\"3.75\")` retorna `3.75`. Some com `+`.",
        testCases: [
          {
            description: "valorNumerico deve ser 150 (number)",
            code: "valorNumerico === 150 && typeof valorNumerico === \"number\"",
          },
          {
            description: "preco deve ser 3.75 (number)",
            code: "preco === 3.75 && typeof preco === \"number\"",
          },
          {
            description: "total deve ser 153.75",
            code: "Math.abs(total - 153.75) < 0.001",
          },
          {
            description: "Number(\"abc\") deve ser NaN",
            code: "isNaN(Number(\"abc\"))",
          },
        ],
        defaultCode: `const entrada = "150";

// Converta entrada para número e declare valorNumerico
// Converta "3.75" com parseFloat e declare preco
// Some em total
`,
      },
      {
        id: "l9",
        title: "Conversão: number → string",
        description:
          "Para converter um número em string, use `String()` ou o método `.toString()`. Isso é útil ao montar mensagens, exibir valores formatados ou armazenar dados.",
        exampleCode: `const numero = 2024;

const s1 = String(numero);
console.log(s1);          // "2024"
console.log(typeof s1);   // "string"

const s2 = numero.toString();
console.log(s2);          // "2024"
console.log(s2 === s1);   // true`,
        taskDescription:
          "Declare `ano` com o valor `2024`. Converta para string com `String()` e guarde em `anoTexto`. Declare `versao` com `7` e converta usando `.toString()` guardando em `versaoTexto`. Crie `label` com o valor `\"Versão \" + versaoTexto`.",
        hint: "`String(numero)` e `numero.toString()` produzem o mesmo resultado. Depois concatene normalmente com `+`.",
        testCases: [
          {
            description: "anoTexto deve ser \"2024\" (string)",
            code: "anoTexto === \"2024\" && typeof anoTexto === \"string\"",
          },
          {
            description: "versaoTexto deve ser \"7\" (string)",
            code: "versaoTexto === \"7\" && typeof versaoTexto === \"string\"",
          },
          {
            description: "label deve ser \"Versão 7\"",
            code: "label === \"Versão 7\"",
          },
          {
            description: "typeof versao deve ser \"number\" (original não muda)",
            code: "typeof versao === \"number\"",
          },
        ],
        defaultCode: `const ano = 2024;

// Converta ano com String() e declare anoTexto
// Declare versao = 7, converta com .toString() para versaoTexto
// Declare label = "Versão " + versaoTexto
`,
      },
      {
        id: "l10",
        title: "Coerção implícita e `===` vs `==`",
        description:
          "JavaScript converte tipos automaticamente em certas operações — isso se chama coerção implícita. O operador `==` compara com coerção (perigoso), enquanto `===` compara sem coerção (recomendado). Entender esses casos evita bugs difíceis de rastrear.",
        exampleCode: `console.log("5" + 1);   // "51"  — + concatena quando há string
console.log("5" - 1);   // 4    — - converte string para number
console.log("5" == 5);  // true  — == coerce tipos
console.log("5" === 5); // false — === não coerce`,
        taskDescription:
          "Declare `somaImplicita` como `\"10\" + 5` (observe o resultado). Declare `subImplicita` como `\"10\" - 5`. Declare `igualdadeFraca` como `\"7\" == 7` e `igualdadeEstrita` como `\"7\" === 7`.",
        hint: "Com `+`, se um dos operandos for string, o resultado é string (concatenação). Com `-`, JavaScript tenta converter para número. `==` faz coerção de tipos, `===` não faz.",
        testCases: [
          {
            description: "somaImplicita deve ser \"105\" (string, por concatenação)",
            code: "somaImplicita === \"105\"",
          },
          {
            description: "subImplicita deve ser 5 (number, por coerção)",
            code: "subImplicita === 5 && typeof subImplicita === \"number\"",
          },
          {
            description: "igualdadeFraca deve ser true (== com coerção)",
            code: "igualdadeFraca === true",
          },
          {
            description: "igualdadeEstrita deve ser false (=== sem coerção)",
            code: "igualdadeEstrita === false",
          },
          {
            description: "typeof somaImplicita deve ser \"string\"",
            code: "typeof somaImplicita === \"string\"",
          },
        ],
        defaultCode: `// Declare as quatro variáveis e observe os resultados
let somaImplicita;
let subImplicita;
let igualdadeFraca;
let igualdadeEstrita;
`
      }
    ]
  },
  {
    id: "m2",
    title: "Condicionais",
    difficulty: "Intermediário",
    lessons: [
      {
        id: "l1",
        title: "O básico do `if`",
        description: "A estrutura `if` (se) permite que seu código tome decisões. Se a condição entre parênteses for verdadeira (`true`), o bloco de código dentro das chaves será executado.",
        exampleCode: `const idade = 20;
if (idade >= 18) {
  console.log("Pode entrar!");
}`,
        taskDescription: "Declare uma variável `chuva` com o valor `true`. Use um `if` para verificar se `chuva` é verdadeiro e, dentro do bloco, declare uma variável `trazerGuardaChuva` com o valor `true`.",
        hint: "A estrutura é `if (condicao) { ... }`. Lembre-se que variáveis declaradas dentro de um bloco `if` só existem lá se usar `let` ou `const`, mas para este teste, declare-a sem problemas.",
        testCases: [
          {
            description: "chuva deve ser true",
            code: "chuva === true"
          },
          {
            description: "trazerGuardaChuva deve ser true",
            code: "trazerGuardaChuva === true"
          }
        ],
        defaultCode: `// Declare chuva e o bloco if
`
      },
      {
        id: "l2",
        title: "Usando o `else`",
        description: "O `else` (senão) define o que acontece quando a condição do `if` é falsa. É o caminho alternativo do seu código.",
        exampleCode: `const hora = 14;
if (hora < 12) {
  console.log("Bom dia!");
} else {
  console.log("Boa tarde!");
}`,
        taskDescription: "Declare `nota` como `5`. Se `nota` for maior ou igual a `7`, declare `resultado` como `\"Aprovado\"`. Caso contrário (`else`), declare `resultado` como `\"Reprovado\"`.",
        hint: "Combine `if (condicao) { ... }` com `else { ... }`.",
        testCases: [
          {
            description: "resultado deve ser \"Reprovado\" para nota 5",
            code: "resultado === \"Reprovado\""
          }
        ],
        defaultCode: `const nota = 5;
let resultado;

// Use if/else para definir o resultado
`
      },
      {
        id: "l3",
        title: "Encadeando com `else if`",
        description: "Quando você tem mais de duas opções, pode usar o `else if`. Ele permite testar múltiplas condições em sequência.",
        exampleCode: `const sinal = "amarelo";
if (sinal === "verde") {
  console.log("Siga");
} else if (sinal === "amarelo") {
  console.log("Atenção");
} else {
  console.log("Pare");
}`,
        taskDescription: "Declare `temperatura` como `35`. Se for maior que `30`, `clima` deve ser `\"Quente\"`. Se for entre `20` e `30` (inclusive), `clima` deve ser `\"Agradável\"`. Se for menor que `20`, `clima` deve ser `\"Frio\"`.",
        hint: "Use `if`, depois `else if`, e termine com `else`.",
        testCases: [
          {
            description: "clima deve ser \"Quente\" para 35 graus",
            code: "clima === \"Quente\""
          }
        ],
        defaultCode: `const temperatura = 35;
let clima;

// Use if / else if / else
`
      },
      {
        id: "l4",
        title: "Comparadores de Grandeza",
        description: "Usamos `>`, `<`, `>=` e `<=` para comparar números. Essas expressões sempre resultam em um valor booleano (`true` ou `false`).",
        exampleCode: `console.log(10 > 5);  // true
console.log(5 <= 5);  // true
console.log(3 < 1);   // false`,
        taskDescription: "Declare `estoque` como `10` e `pedido` como `12`. Declare `podeAtender` como o resultado da comparação: `estoque` é maior ou igual ao `pedido`?",
        hint: "Use o operador `>=` para comparar `estoque` e `pedido`.",
        testCases: [
          {
            description: "podeAtender deve ser false",
            code: "podeAtender === false"
          }
        ],
        defaultCode: `const estoque = 10;
const pedido = 12;

// Declare podeAtender
`
      },
      {
        id: "l5",
        title: "Igualdade Estrita",
        description: "Em JavaScript, `===` verifica se o valor E o tipo são iguais. Já `!==` verifica se são diferentes. Evite usar `==` pois ele pode causar comportamentos inesperados.",
        exampleCode: `console.log(5 === 5);    // true
console.log(5 === "5");  // false
console.log(10 !== 5);   // true`,
        taskDescription: "Declare `senhaSalva` como `\"1234\"` e `senhaDigitada` como `1234` (número). Declare `acessoConcedido` comparando as duas com igualdade estrita (`===`).",
        hint: "Lembre-se que string e número não são estritamente iguais.",
        testCases: [
          {
            description: "acessoConcedido deve ser false",
            code: "acessoConcedido === false"
          }
        ],
        defaultCode: `const senhaSalva = "1234";
const senhaDigitada = 1234;

// Declare acessoConcedido
`
      },
      {
        id: "l6",
        title: "Operador Lógico E (`&&`)",
        description: "O operador `&&` retorna `true` apenas se TODAS as condições forem verdadeiras.",
        exampleCode: `const temOvo = true;
const temLeite = true;
const podeFazerBolo = temOvo && temLeite; // true`,
        taskDescription: "Declare `usuarioLogado` como `true` e `possuiAdmin` como `false`. Declare `podeDeletar` que será `true` apenas se o usuário estiver logado E for admin.",
        hint: "Use o operador `&&`.",
        testCases: [
          {
            description: "podeDeletar deve ser false",
            code: "podeDeletar === false"
          }
        ],
        defaultCode: `const usuarioLogado = true;
const possuiAdmin = false;

// Declare podeDeletar
`
      },
      {
        id: "l7",
        title: "Operador Lógico OU (`||`)",
        description: "O operador `||` retorna `true` se PELO MENOS UMA das condições for verdadeira.",
        exampleCode: `const temDinheiro = false;
const temCartao = true;
const podeComprar = temDinheiro || temCartao; // true`,
        taskDescription: "Declare `ehSabado` como `false` e `ehDomingo` como `true`. Declare `ehFimDeSemana` que será verdadeiro se for sábado OU domingo.",
        hint: "Use o operador `||`.",
        testCases: [
          {
            description: "ehFimDeSemana deve ser true",
            code: "ehFimDeSemana === true"
          }
        ],
        defaultCode: `const ehSabado = false;
const ehDomingo = true;

// Declare ehFimDeSemana
`
      },
      {
        id: "l8",
        title: "Operador de Negação (`!`)",
        description: "O operador `!` inverte o valor booleano. O que é `true` vira `false`, e vice-versa.",
        exampleCode: `const ligado = true;
console.log(!ligado); // false`,
        taskDescription: "Declare `estaVazio` como `false`. Declare `temConteudo` como a negação de `estaVazio`.",
        hint: "Use `!` antes da variável.",
        testCases: [
          {
            description: "temConteudo deve ser true",
            code: "temConteudo === true"
          }
        ],
        defaultCode: `const estaVazio = false;

// Declare temConteudo
`
      },
      {
        id: "l9",
        title: "Operador Ternário",
        description: "O ternário é um atalho para o `if/else` em uma única linha. Sua estrutura é: `condicao ? valor_se_true : valor_se_false`.",
        exampleCode: `const idade = 15;
const status = idade >= 18 ? "Adulto" : "Menor";`,
        taskDescription: "Declare `saldo` como `-10`. Use um ternário para definir `mensagem` como `\"Positivo\"` se saldo for maior ou igual a zero, ou `\"Negativo\"` caso contrário.",
        hint: "A estrutura é `const x = condicao ? 'sim' : 'nao';`.",
        testCases: [
          {
            description: "mensagem deve ser \"Negativo\"",
            code: "mensagem === \"Negativo\""
          }
        ],
        defaultCode: `const saldo = -10;

// Declare mensagem usando ternário
`
      },
      {
        id: "l10",
        title: "Desafio: Calculadora de Desconto",
        description: "Vamos juntar tudo! Calcule o preço final de um produto baseado no valor e no método de pagamento.",
        exampleCode: `const valor = 100;
const metodo = "pix";
const final = metodo === "pix" ? valor * 0.9 : valor;`,
        taskDescription: "Declare `valorCompra` como `200` e `ehPrimeiraCompra` como `true`. Se for a primeira compra, o desconto é de `20%`. Caso contrário, é `0%`. Calcule o `valorFinal`.",
        hint: "20% de desconto significa multiplicar por 0.8.",
        testCases: [
          {
            description: "valorFinal deve ser 160 para primeira compra de 200",
            code: "valorFinal === 160"
          }
        ],
        defaultCode: `const valorCompra = 200;
const ehPrimeiraCompra = true;

// Calcule valorFinal com base no desconto
`
      }
    ]
  },
  {
    id: "m3",
    title: "Laços de Repetição",
    difficulty: "Intermediário",
    lessons: [
      {
        id: "l1",
        title: "O laço `for` básico",
        description:
          "O laço `for` repete um bloco de código um número determinado de vezes. Sua estrutura tem três partes: inicialização (`let i = 0`), condição (`i < 5`) e incremento (`i++`). É o laço mais usado quando você sabe quantas repetições precisa.",
        exampleCode: `for (let i = 0; i < 3; i++) {\n  console.log(i); // 0, 1, 2\n}`,
        taskDescription:
          "Use um laço `for` que começa em `0`, vai até `4` (inclusive) e incrementa de 1 em 1. Dentro do laço, acumule a soma de todos os índices em uma variável `soma` declarada antes do laço.",
        hint: "Declare `let soma = 0` antes do `for`. Dentro do laço, use `soma += i` para acumular.",
        testCases: [
          {
            description: "soma deve ser 10 (0+1+2+3+4)",
            code: "soma === 10",
          },
        ],
        defaultCode: `let soma = 0;\n\n// Use um for para somar de 0 a 4\n`,
      },
      {
        id: "l2",
        title: "Contando de trás para frente",
        description:
          "O laço `for` não precisa incrementar — você pode decrementar com `i--` para contar regressivamente. Basta ajustar a condição para verificar quando parar.",
        taskDescription:
          "Use um laço `for` que começa em `5` e conta regressivamente até `1` (inclusive), decrementando 1 a cada iteração. Dentro do laço, acumule todos os valores em `somaRegressiva`.",
        hint: "A condição deve ser `i >= 1` e o passo deve ser `i--`.",
        testCases: [
          {
            description: "somaRegressiva deve ser 15 (5+4+3+2+1)",
            code: "somaRegressiva === 15",
          },
        ],
        defaultCode: `let somaRegressiva = 0;\n\n// Use um for regressivo de 5 até 1\n`,
      },
      {
        id: "l3",
        title: "Iterando sobre um array com `for`",
        description:
          "Um uso clássico do `for` é percorrer todos os elementos de um array usando o índice. O índice vai de `0` até `array.length - 1`.",
        exampleCode: `const frutas = ["maçã", "banana", "laranja"];\nfor (let i = 0; i < frutas.length; i++) {\n  console.log(frutas[i]);\n}`,
        taskDescription:
          'Dado o array `const convidados = ["Ana", "Bruno", "Carla", "Diego"]`, use um `for` para contar quantos convidados existem sem usar `.length` diretamente — incremente um contador `total` a cada iteração.',
        hint: "Declare `let total = 0` e dentro do laço faça `total++` a cada iteração.",
        testCases: [
          {
            description: "total deve ser 4",
            code: "total === 4",
          },
        ],
        defaultCode: `const convidados = ["Ana", "Bruno", "Carla", "Diego"];\nlet total = 0;\n\n// Use um for para contar os convidados\n`,
      },
      {
        id: "l4",
        title: "Desafio `for`: Tabuada",
        description:
          "Vamos aplicar o `for` em um cenário prático: gerar a tabuada de um número. A tabuada de N de 1 a 10 é simplesmente N multiplicado por cada valor de 1 a 10.",
        taskDescription:
          "Declare `const numero = 7`. Use um `for` de `1` a `10` (inclusive) para calcular a soma de todos os resultados da tabuada de 7 (ou seja, `7*1 + 7*2 + ... + 7*10`). Guarde o resultado em `somaTabuada`.",
        hint: "Dentro do laço, acumule com `somaTabuada += numero * i`.",
        testCases: [
          {
            description: "somaTabuada deve ser 385 (7 × 55, onde 55 = 1+2+...+10)",
            code: "somaTabuada === 385",
          },
        ],
        defaultCode: `const numero = 7;\nlet somaTabuada = 0;\n\n// Use um for de 1 a 10 para somar a tabuada de numero\n`,
      },
      {
        id: "l5",
        title: "O laço `while` básico",
        description:
          "O laço `while` repete um bloco enquanto uma condição for verdadeira. Diferente do `for`, ele é ideal quando você não sabe de antemão quantas vezes o laço vai rodar. Cuidado: se a condição nunca se tornar `false`, o laço roda infinitamente.",
        exampleCode: `let contador = 0;\nwhile (contador < 3) {\n  console.log(contador); // 0, 1, 2\n  contador++;\n}`,
        taskDescription:
          "Declare `let estoque = 20`. Use um `while` para simular vendas: enquanto `estoque` for maior que `0`, subtraia `3` por iteração (cada venda retira 3 unidades). Conte quantas vendas completas foram realizadas em `vendas` antes do estoque ficar em 0 ou menos.",
        hint: "Declare `let vendas = 0` antes do laço. Dentro do `while`, faça `estoque -= 3` e `vendas++`.",
        testCases: [
          {
            description:
              "vendas deve ser 7 (20 / 3 = 6.66, logo 7 subtrações levam estoque a <= 0 com passos de -3: 20,17,14,11,8,5,2,-1)",
            code: "vendas === 7",
          },
        ],
        defaultCode: `let estoque = 20;\nlet vendas = 0;\n\n// Use while para simular vendas de 3 unidades até o estoque acabar\n`,
      },
      {
        id: "l6",
        title: "Acumulando com `while`",
        description:
          "O `while` é ótimo para acumulações onde a condição de parada depende do valor acumulado. Por exemplo: continue somando até ultrapassar um limite.",
        taskDescription:
          "Declare `let saldo = 0` e `let meses = 0`. Use um `while` para simular poupança: a cada iteração, some `250` ao `saldo` e incremente `meses`. Pare quando `saldo` for maior ou igual a `1000`. No final, `meses` deve conter quantos meses foram necessários.",
        hint: "A condição do `while` deve ser `saldo < 1000`. Não esqueça de incrementar `meses` dentro do laço.",
        testCases: [
          {
            description: "meses deve ser 4 (250*4 = 1000)",
            code: "meses === 4",
          },
          {
            description: "saldo deve ser 1000 ao final",
            code: "saldo === 1000",
          },
        ],
        defaultCode: `let saldo = 0;\nlet meses = 0;\n\n// Use while para simular poupança mensal de 250 até atingir 1000\n`,
      },
      {
        id: "l7",
        title: "Desafio `while`: Divisão por 2",
        description:
          "Alguns algoritmos repetem uma operação até que um valor chegue a um estado específico — por exemplo, dividir um número pela metade até chegar a 1 ou menos. O `while` é natural para isso.",
        taskDescription:
          "Declare `let valor = 64`. Use um `while` para dividir `valor` por `2` repetidamente enquanto `valor` for maior que `1`. Conte quantas divisões foram necessárias em `divisoes`.",
        hint: "Declare `let divisoes = 0`. Dentro do laço, faça `valor /= 2` e `divisoes++`.",
        testCases: [
          {
            description: "divisoes deve ser 6 (64→32→16→8→4→2→1)",
            code: "divisoes === 6",
          },
          {
            description: "valor deve ser 1 ao final",
            code: "valor === 1",
          },
        ],
        defaultCode: `let valor = 64;\nlet divisoes = 0;\n\n// Use while para dividir valor por 2 até chegar em 1\n`,
      },
      {
        id: "l8",
        title: "O laço `for...of`",
        description:
          "O `for...of` percorre diretamente os valores de um array (ou qualquer iterável), sem precisar de índice. É mais legível que o `for` clássico quando você só precisa dos valores, não das posições.",
        exampleCode: `const cores = ["vermelho", "azul", "verde"];\nfor (const cor of cores) {\n  console.log(cor);\n}`,
        taskDescription:
          "Dado o array `const precos = [15.90, 8.50, 23.00, 4.75]`, use um `for...of` para somar todos os preços em `totalCarrinho`.",
        hint: "Declare `let totalCarrinho = 0` antes do laço. Dentro do `for...of`, acumule com `totalCarrinho += preco`.",
        testCases: [
          {
            description: "totalCarrinho deve ser 52.15",
            code: "Math.abs(totalCarrinho - 52.15) < 0.001",
          },
        ],
        defaultCode: `const precos = [15.90, 8.50, 23.00, 4.75];\nlet totalCarrinho = 0;\n\n// Use for...of para somar os preços\n`,
      },
      {
        id: "l9",
        title: "Filtrando com `for...of`",
        description:
          "Combine `for...of` com `if` para filtrar apenas os elementos que atendem a uma condição — por exemplo, selecionar apenas os números acima de um limite.",
        taskDescription:
          "Dado o array `const temperaturas = [18, 32, 25, 9, 41, 28]`, use um `for...of` combinado com `if` para contar quantas temperaturas são maiores que `25`. Guarde o resultado em `diasQuentes`.",
        hint: "Declare `let diasQuentes = 0`. Para cada temperatura no laço, verifique `if (temperatura > 25)` e incremente `diasQuentes`.",
        testCases: [
          {
            description: "diasQuentes deve ser 3 (32, 41, 28 são > 25)",
            code: "diasQuentes === 3",
          },
        ],
        defaultCode: `const temperaturas = [18, 32, 25, 9, 41, 28];\nlet diasQuentes = 0;\n\n// Use for...of + if para contar temperaturas acima de 25\n`,
      },
      {
        id: "l10",
        title: "`break` e `continue`",
        description:
          "`break` interrompe o laço imediatamente. `continue` pula para a próxima iteração sem executar o restante do bloco atual. Ambos funcionam com `for`, `while` e `for...of`.",
        exampleCode: `for (let i = 0; i < 10; i++) {\n  if (i === 5) break;       // para tudo ao chegar em 5\n  if (i % 2 === 0) continue; // pula os pares\n  console.log(i);            // imprime 1, 3\n}`,
        taskDescription:
          "Dado o array `const numeros = [3, 7, 2, 9, 4, 6, 1, 8]`, use um `for...of` para somar os números. Use `continue` para pular números pares e `break` para parar quando encontrar um número maior que `8`. Guarde a soma em `somaFiltrada`.",
        hint: "Dentro do `for...of`: primeiro verifique `if (numero > 8) break;`, depois `if (numero % 2 === 0) continue;`, então acumule `somaFiltrada += numero`.",
        testCases: [
          {
            description:
              "somaFiltrada deve ser 20 (3+7+9+1=20; pares 2,4,6,8 são pulados com continue; nenhum número é > 8, então break não é acionado)",
            code: "somaFiltrada === 20",
          },
        ],
        defaultCode: `const numeros = [3, 7, 2, 9, 4, 6, 1, 8];\nlet somaFiltrada = 0;\n\n// Use for...of com continue (pular pares) e break (parar se > 8)\n`,
      },
    ],
  },
];

