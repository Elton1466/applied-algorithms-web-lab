
def get_text1():
    # endereco = input("Digite o endereço do arquivo do texto: ")
    # arquivo = open("endereco", "r")
    # return arquivo.readlines()

    return "O coração é um órgão vital para a saúde e a vida. A função principal do coração é bombear o sangue para todo o corpo. O bombeamento contínuo do coração garante que o oxigênio chegue a cada célula. Manter a saúde do coração é crucial. Uma boa saúde cardíaca garante uma vida mais longa. Portanto, cuidar do órgão coração é fundamental para a saúde humana."

def get_text2():
    return "O coração é um órgão chave para a saúde e a existência. A tarefa primordial do coração é impulsionar o sangue por todo o organismo. O impulso constante do coração assegura que o oxigênio alcance toda célula. Preservar a saúde do coração é essencial. Uma excelente saúde cardíaca garante uma existência melhor. Assim, zelar pelo órgão coração é necessário para a saúde geral."

def get_text3():
    return "O sol é a fonte principal de energia para as plantas. As plantas utilizam a luz do sol no processo de fotossíntese. A fotossíntese é o processo onde as plantas convertem luz em alimento. O sol é indispensável para que o processo da fotossíntese ocorra. Sem o sol, as plantas não produziriam alimento. Portanto, a energia do sol sustenta a vida das plantas."

def criar_dicionario_top5(texto):
    stop_words = ['de',  'a',  'o',  'que',  'e',  'do',  'da',  'em',  'um',  'para',  'é',  'com',  'não',  'uma',  'os',  'no',  'se',  'na',  'por',  'mais',  'as',  'dos',  'como',  'mas',  'foi',  'ao',  'ele',  'das',  'tem',  'à',  'seu',  'sua',  'ou',  'ser',  'quando',  'muito',  'há',  'nos',  'já',  'está',  'eu',  'também',  'só',  'pelo',  'pela',  'até',  'isso',  'ela',  'entre',  'era',  'depois',  'sem',  'mesmo',  'aos',  'ter',  'seus',  'quem',  'nas',  'me',  'esse',  'eles',  'estão',  'você',  'tinha',  'foram',  'essa',  'num',  'nem',  'suas',  'meu',  'às',  'minha',  'têm',  'numa',  'pelos',  'elas',  'havia',  'seja',  'qual',  'será',  'nós',  'tenho',  'lhe',  'deles',  'essas',  'esses',  'pelas',  'este',  'fosse',  'dele',  'tu',  'te',  'vocês',  'vos',  'lhes',  'meus',  'minhas',  'teu',  'tua',  'teus',  'tuas',  'nosso',  'nossa',  'nossos',  'nossas',  'dela',  'delas',  'esta',  'estes',  'estas',  'aquele',  'aquela',  'aqueles',  'aquelas',  'isto',  'aquilo',  'estou',  'está',  'estamos',  'estão',  'estive',  'esteve',  'estivemos',  'estiveram',  'estava',  'estávamos',  'estavam',  'estivera',  'estivéramos',  'esteja',  'estejamos',  'estejam',  'estivesse',  'estivéssemos',  'estivessem',  'estiver',  'estivermos',  'estiverem',  'hei',  'há',  'havemos',  'hão',  'houve',  'houvemos',  'houveram',  'houvera',  'houvéramos',  'haja',  'hajamos',  'hajam',  'houvesse',  'houvéssemos',  'houvessem',  'houver',  'houvermos',  'houverem',  'houverei',  'houverá',  'houveremos',  'houverão',  'houveria',  'houveríamos',  'houveriam',  'sou',  'somos',  'são',  'era',  'éramos',  'eram',  'fui',  'foi',  'fomos',  'foram',  'fora',  'fôramos',  'seja',  'sejamos',  'sejam',  'fosse',  'fôssemos',  'fossem',  'for',  'formos',  'forem',  'serei',  'será',  'seremos',  'serão',  'seria',  'seríamos',  'seriam',  'tenho',  'tem',  'temos',  'tém',  'tinha',  'tínhamos',  'tinham',  'tive',  'teve',  'tivemos',  'tiveram',  'tivera',  'tivéramos',  'tenha',  'tenhamos',  'tenham',  'tivesse',  'tivéssemos',  'tivessem',  'tiver',  'tivermos',  'tiverem',  'terei',  'terá',  'teremos',  'terão',  'teria',  'teríamos',  'teriam']
    palavras_validas = []
    dicionario = {}

    for palavra in texto.split(" "):
        palavra_limpa = palavra.strip(",!?.;/()[]\'\"\\").lower()
        if palavra_limpa not in stop_words:
            if dicionario.get(palavra_limpa) is None:
                dicionario.setdefault(palavra_limpa, 1)
            else:
                dicionario[palavra_limpa] = dicionario.get(palavra_limpa) + 1
    
    dicionario_top5 = {}
    j = 0

    for i in sorted(dicionario, key=dicionario.get, reverse=True):

        dicionario_top5.setdefault(i, dicionario[i])

        if j == 4:
            break        
        j += 1

    return dicionario_top5
    
# Monta a estrutura de dados correspondente ao vocabulário encontrado nos três textos
# É montado a partir das 5 palavras mais frequentes de cada um dos três textos
def criar_vocabulario(dicionario1, dicionario2, dicionario3):

    # Cria um conjunto no qual cada elemento é único e representa uma palavra dos dicionários
    # Será usada para criar as chaves do dicionário
    todas_as_palavras = set(dicionario1.keys()) | set(dicionario2.keys()) | set(dicionario3.keys())

    # O vocabulário terá uma palavra como chave
    # O valor correspondente a essa chave será uma lista que contenha a frequência da palavra em cada um dos três textos
    # Exemplo de um registro: "palavra": [frequencia_texto1, frequencia_texto2, frequencia_texto3]
    vocabulario = {}

    for palavra in todas_as_palavras:
        # Para cada palavra, tenta utilizá-la como chave nos dicionários dos textos
        # Se a palavra existe no dicionário, atribui sua frequência naquele texto. Caso contrário, atribui 0
        frequencia_texto1 = dicionario1.get(palavra, 0)
        frequencia_texto2 = dicionario2.get(palavra, 0)
        frequencia_texto3 = dicionario3.get(palavra, 0)
        
        # Adiciona a palavra como chave no dicionário. Seu valor é uma lista das frequências
        vocabulario[palavra] = [frequencia_texto1, frequencia_texto2, frequencia_texto3]

    return vocabulario

def calcular_produto_escalar(vetor_a, vetor_b):
    # Calcula o produto escalar entre dois vetores
    # (vetor_a[0] * vetor_b[0]) + (vetor_a[1] * vetor_b[1]) + ...
    
    produto_escalar = 0
    # Multiplica os elementos correspondentes dos vetores e soma os resultados
    for i, j in zip(vetor_a, vetor_b):
        produto_escalar += i * j
    
    return produto_escalar

def calcular_magnitude(vetor):
    # Calcula a magnitude do vetor
    # ||vetor|| = √(vetor[0]² + vetor[1]² + ...)

    resultado = 0
    for elemento in vetor:
        resultado += elemento ** 2
        
    # Raiz quadrada da soma dos quadrados dos elementos do vetor
    return pow(resultado, 0.5)

    def calcular_similaridade_cossenos(vetor_a, vetor_b):
        # Similaridade de cossenos (CS) = (A . B) / (||A|| ||B||)
        # Calcula (A . B)
        produto_escalar = calcular_produto_escalar(vetor_a, vetor_b)

        # Calcula ||A||
        magnitude_a = calcular_magnitude(vetor_a)

        # Calcula ||B||
        magnitude_b = calcular_magnitude(vetor_b)

        # Calcula (A . B) / (||A|| ||B||)
        # Retorna a porcentagem de semelhança entre os textos
        return  produto_escalar / (magnitude_a * magnitude_b)

if __name__ == "__main__":

    texto_original = get_text1()
    texto_plagio = get_text2()
    texto_alternativo = get_text3()

    print(criar_dicionario_top5(texto_original))
    print(criar_dicionario_top5(texto_plagio))
    print(criar_dicionario_top5(texto_alternativo))
       
    print(criar_vocabulario(criar_dicionario_top5(texto_original), criar_dicionario_top5(texto_plagio), criar_dicionario_top5(texto_alternativo)))
