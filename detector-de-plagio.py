# Pergunta ao usuário qual deve ser a opção de entrada para os textos
def opcoes_entrada_texto():
    while True:
        print("Digite qual deve ser o modo de entrada dos textos:")
        print("1 - Digitar texto manualmente")
        print("2 - Carregar texto de um arquivo .txt")
        print("3 - Usar textos padrão de teste")
        opcao = input("Escolha uma opção: ")

        if opcao in ("1", "2", "3"):
            return opcao
        else:
            print("Opção inválida. Tente novamente.\n")


# Função para solicitar os textos
def solicitar_texto(numero_texto, modo):
    # Inserir o texto manualmente
    if modo == "1":
        return input(f"\nDigite o {numero_texto} texto:\n")
    # Inserir por meio de arquivo .txt
    if modo == "2":
        while True:
            caminho = input(f"Informe o caminho do arquivo para o {numero_texto} texto: ")
            try:
                with open(caminho, "r", encoding="utf-8") as f:
                    return f.read()
            except Exception as e:
                print(f"Erro ao abrir arquivo: {e}")
                print("Tente novamente.\n")
    # Utilizar textos pré definidos
    if modo == "3":
        textos_pre_definidos = {
            "primeiro": "O coração é um órgão vital para a saúde e a vida. A função principal do coração é bombear o sangue para todo o corpo. O bombeamento contínuo do coração garante que o oxigênio chegue a cada célula. Manter a saúde do coração é crucial. Uma boa saúde cardíaca garante uma vida mais longa. Portanto, cuidar do órgão coração é fundamental para a saúde humana.",
            "segundo": "O coração é um órgão chave para a saúde e a existência. A tarefa primordial do coração é impulsionar o sangue por todo o organismo. O impulso constante do coração assegura que o oxigênio alcance toda célula. Preservar a saúde do coração é essencial. Uma excelente saúde cardíaca garante uma existência melhor. Assim, zelar pelo órgão coração é necessário para a saúde geral.",
            "terceiro": "O sol é a fonte principal de energia para as plantas. As plantas utilizam a luz do sol no processo de fotossíntese. A fotossíntese é o processo onde as plantas convertem luz em alimento. O sol é indispensável para que o processo da fotossíntese ocorra. Sem o sol, as plantas não produziriam alimento. Portanto, a energia do sol sustenta a vida das plantas."
        }
        return textos_pre_definidos[numero_texto]

# Função que propões reunir as 5 palavras mais frequentes em um texto
# Retorna um dicionário com 5 registros, sendo: "palavra": frequencia
def criar_dicionario_top5(texto):
    # Lista de 220 stop words em lower case
    stop_words = ['de',  'a',  'o',  'que',  'e',  'do',  'da',  'em',  'um',  'para',  'é',  'com',  'não',  'uma',  'os',  'no',  'se',  'na',  'por',  'mais',  'as',  'dos',  'como',  'mas',  'foi',  'ao',  'ele',  'das',  'tem',  'à',  'seu',  'sua',  'ou',  'ser',  'quando',  'muito',  'há',  'nos',  'já',  'está',  'eu',  'também',  'só',  'pelo',  'pela',  'até',  'isso',  'ela',  'entre',  'era',  'depois',  'sem',  'mesmo',  'aos',  'ter',  'seus',  'quem',  'nas',  'me',  'esse',  'eles',  'estão',  'você',  'tinha',  'foram',  'essa',  'num',  'nem',  'suas',  'meu',  'às',  'minha',  'têm',  'numa',  'pelos',  'elas',  'havia',  'seja',  'qual',  'será',  'nós',  'tenho',  'lhe',  'deles',  'essas',  'esses',  'pelas',  'este',  'fosse',  'dele',  'tu',  'te',  'vocês',  'vos',  'lhes',  'meus',  'minhas',  'teu',  'tua',  'teus',  'tuas',  'nosso',  'nossa',  'nossos',  'nossas',  'dela',  'delas',  'esta',  'estes',  'estas',  'aquele',  'aquela',  'aqueles',  'aquelas',  'isto',  'aquilo',  'estou',  'está',  'estamos',  'estão',  'estive',  'esteve',  'estivemos',  'estiveram',  'estava',  'estávamos',  'estavam',  'estivera',  'estivéramos',  'esteja',  'estejamos',  'estejam',  'estivesse',  'estivéssemos',  'estivessem',  'estiver',  'estivermos',  'estiverem',  'hei',  'há',  'havemos',  'hão',  'houve',  'houvemos',  'houveram',  'houvera',  'houvéramos',  'haja',  'hajamos',  'hajam',  'houvesse',  'houvéssemos',  'houvessem',  'houver',  'houvermos',  'houverem',  'houverei',  'houverá',  'houveremos',  'houverão',  'houveria',  'houveríamos',  'houveriam',  'sou',  'somos',  'são',  'era',  'éramos',  'eram',  'fui',  'foi',  'fomos',  'foram',  'fora',  'fôramos',  'seja',  'sejamos',  'sejam',  'fosse',  'fôssemos',  'fossem',  'for',  'formos',  'forem',  'serei',  'será',  'seremos',  'serão',  'seria',  'seríamos',  'seriam',  'tenho',  'tem',  'temos',  'tém',  'tinha',  'tínhamos',  'tinham',  'tive',  'teve',  'tivemos',  'tiveram',  'tivera',  'tivéramos',  'tenha',  'tenhamos',  'tenham',  'tivesse',  'tivéssemos',  'tivessem',  'tiver',  'tivermos',  'tiverem',  'terei',  'terá',  'teremos',  'terão',  'teria',  'teríamos',  'teriam']
    dicionario = {}

    pontuacao = ",!?.;/()[]\'\"\\"

    for p in pontuacao:
        texto = texto.replace(p, " ")

    # Itera pelas palavras do texto, eliminando pontuação, stop words e formatando em lower case
    for palavra in texto.split():
        palavra_lower = palavra.lower()
        if palavra_lower not in stop_words:
            if dicionario.get(palavra_lower) is None:
                # Se a palavra ainda não foi adicionada ao dicionário, é acrescentada com 1 de frequência
                dicionario.setdefault(palavra_lower, 1)
            else:
                # Se já existe no dicionário, soma 1 ao valor correspondente a sua frequência no texto
                dicionario[palavra_lower] = dicionario.get(palavra_lower) + 1
    
    dicionario_top5 = {}
    j = 0
    # Ordena o dicionario com todas as palavras, com base em suas frequencias no texto
    # Retorna um novo dicionario com as 5 palavras mais frequentes
    for i in sorted(dicionario, key=dicionario.get, reverse=True):
        dicionario_top5.setdefault(i, dicionario[i])
        if j == 4:
            break        
        j += 1
    return dicionario_top5
    
def exibir_top5_palavras(dicionario_top5, numero_texto):
    print(f"Top 5 palavras - Texto {numero_texto}:")

    for palavra, frequencia in dicionario_top5.items():
        print(f"  - {palavra}: {frequencia}")
    print()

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
    
# Essa função propõe definir mensagens indicando o nível de plágio, com base na porcentagem calculada a partir da similaridade de cossenos
def niveis_plagio(porcentagem):
    if 0 <= porcentagem < 1:
        mensagem = "Nenhuma correspondência foi detectada entre os textos. O conteúdo de um original em relação ao outro."
    elif 1 <= porcentagem < 25:
        mensagem = "Correspondência MÍNIMA entre os textos. Baixo nível de similaridade, não sendo considerado plágio."
    elif 25 <= porcentagem < 50:
        mensagem = "Correspondência MODERADA entre os textos. Há certa similaridade entre eles, mas não é considerado plágio."
    elif 50 <= porcentagem < 75:
        mensagem = "Correspondência SUBSTANCIAL entre os textos. Alto risco de plágio, devido ao conteúdo significativamente similar ao original."
    elif 75 <= porcentagem <= 100:
        mensagem = "Correspondência ALTA entre os textos. Forte evidência de plágio direto ou cópia."
    else:
        mensagem = "Erro. Porcentagem de similaridade está fora da faixa de 0 a 100%."
        
    return mensagem
    
def verificar_plagio(vocabulario):
    vetor_frequencias_texto1 = []
    vetor_frequencias_texto2 = []
    vetor_frequencias_texto3 = []

    # Monta os vetores com as frequências de cada texto
    for frequencias in vocabulario.values():
        vetor_frequencias_texto1.append(frequencias[0])
        vetor_frequencias_texto2.append(frequencias[1])
        vetor_frequencias_texto3.append(frequencias[2])
        
    # Chama o método que calcula a similaridade de cossenos, com base nos vetores que representam as frequencias de cada palavra nos textos
    # Primeiro, compara o texto 1 (original) com o texto 2 (plágio)
    porcentagem_plagio_texto1_texto2 = calcular_similaridade_cossenos(vetor_frequencias_texto1, vetor_frequencias_texto2) * 100

    # Compara o texto 1 (original) com o texto 3 (alternativo)
    porcentagem_plagio_texto1_texto3 = calcular_similaridade_cossenos(vetor_frequencias_texto1, vetor_frequencias_texto3) * 100

    print("Comparação entre Texto 1 e Texto 2:")
    print(f"- Porcentagem de similaridade: {porcentagem_plagio_texto1_texto2:.2f}%")
    print(f"- Análise: {niveis_plagio(porcentagem_plagio_texto1_texto2)}\n")

    print("------------------------------------------\n")

    print("Comparação entre Texto 1 e Texto 3:")
    print(f"- Porcentagem de similaridade: {porcentagem_plagio_texto1_texto3:.2f}%")
    print(f"- Análise: {niveis_plagio(porcentagem_plagio_texto1_texto3)}\n")

if __name__ == "__main__":

    print("\n==========================================")
    print("        SISTEMA DE DETECÇÃO DE PLÁGIO")
    print("==========================================\n")

    print("Instruções:")
    print("- Deverão ser fornecidos 3 textos. Exemplo:")
    print("  - Texto 1: Original")
    print("  - Texto 2: Possível plágio")
    print("  - Texto 3: Texto alternativo")
    print("- Ao final, será indicada a correspondência entre os textos 1 e 2 e a correspondência dos textos 1 e 3, indicando um possível plágio.\n")

    # Solicita o modo como os textos serão informados
    opcao = opcoes_entrada_texto()

    # Solicita as entradas dos textos
    texto1 = solicitar_texto("primeiro", opcao)
    texto2 = solicitar_texto("segundo", opcao)
    texto3 = solicitar_texto("terceiro", opcao)
    
    print("\n==========================================")
    print("        TEXTOS ")
    print("==========================================")
        # Exibe os textos
    print(f"\n- Texto 1:\n{texto1}")
    print(f"\n- Texto 2:\n{texto2}")
    print(f"\n- Texto 3:\n{texto3}")

    print("\n==========================================")
    print("        PRINCIPAIS PALAVRAS")
    print("==========================================\n")

    # Obtém as 5 palavras mais frequentes de cada texto
    dicionario_texto1 = criar_dicionario_top5(texto1)
    dicionario_texto2 = criar_dicionario_top5(texto2)
    dicionario_texto3 = criar_dicionario_top5(texto3)
    # Exibe as palavras mais frequentes em cada texto
    exibir_top5_palavras(dicionario_texto1, 1)
    exibir_top5_palavras(dicionario_texto2, 2)
    exibir_top5_palavras(dicionario_texto3, 3)

    print("\n==========================================")
    print("        RESULTADO DA ANÁLISE ")
    print("==========================================\n")

    # Cria o vocabulario com a combinação das principais palavras encontradas e a frequência delas em cada um dos textos
    vocabulario = criar_vocabulario(dicionario_texto1, dicionario_texto2, dicionario_texto3)

    # Chama as funções responsáveis pelos cálculos e realiza a análise de similaridade dos textos1  
    verificar_plagio(vocabulario)

    print("==========================================")
    print("             FIM DA EXECUÇÃO ")
    print("==========================================\n")