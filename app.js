document.addEventListener("DOMContentLoaded", () => {
    const statusMessage = document.getElementById("status-message");
    const productCard = document.getElementById("product-card");

    // 1. Função que faz o Fetch na API do Open Food Facts
    async function buscarProduto(codigoBarras) {
        statusMessage.textContent = `A buscar produto: ${codigoBarras}...`;
        productCard.classList.add("hidden");

        const url = `https://world.openfoodfacts.org/api/v0/product/${codigoBarras}.json`;

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Erro na requisição da API.");

            const data = await response.json();

            // Verificar se o produto foi encontrado na base de dados (status 1 significa encontrado)
            if (data.status === 1) {
                exibirProduto(data.product);
                statusMessage.textContent = "Produto encontrado!";
            } else {
                statusMessage.textContent = "Produto não registado na base de dados do Open Food Facts.";
            }

        } catch (error) {
            console.error(error);
            statusMessage.textContent = "Erro ao conectar com a API. Verifica a tua ligação.";
        }
    }

    // 2. Função para injetar os dados do JSON no HTML
    function exibirProduto(product) {
        // Mapeamento dos campos do JSON conforme a imagem da demanda
        document.getElementById("prod-nome").textContent = product.product_name || "Nome não disponível";
        document.getElementById("prod-marca").textContent = product.brands || "Marca desconhecida";
        document.getElementById("prod-qtd").textContent = product.quantity || "Não especificada";
        document.getElementById("prod-embalagem").textContent = product.packaging || "Não especificada";
        document.getElementById("prod-categoria").textContent = product.categories || "Não categorizado";
        
        // Grau de processamento industrial (Nova Group 1 a 4)
        const novaGroup = product.nova_group;
        const novaElement = document.getElementById("prod-nova");
        if (novaGroup) {
            novaElement.textContent = `Grupo ${novaGroup}`;
            // Mudar cor com base no processamento
            novaElement.style.backgroundColor = novaGroup > 2 ? "#ef4444" : "#22c55e"; 
        } else {
            novaElement.textContent = "N/A";
            novaElement.style.backgroundColor = "#94a3b8";
        }

        // Imagem do produto
        const imgElement = document.getElementById("prod-img");
        imgElement.src = product.image_url || "https://via.placeholder.com/100?text=Sem+Foto";

        // Tratar Alérgenos
        const alergenos = product.allergens_from_ingredients || product.allergens;
        document.getElementById("prod-alergenos").textContent = alergenos ? alergenos : "Nenhum alérgeno crítico detetado.";

        // Mostrar o Card
        productCard.classList.remove("hidden");
    }

    // 3. Configuração e Inicialização do Scanner de Código de Barras
    function onScanSuccess(decodedText, decodedResult) {
        // Quando ler o código com sucesso, para o scanner temporariamente e busca o produto
        console.log(`Código detetado: ${decodedText}`);
        buscarProduto(decodedText);
    }

    function onScanFailure(error) {
        // Falhas de leitura contínuas (comum enquanto a câmara foca), pode ser ignorado no log
    }

    // Inicializa o leitor na div #reader
    let html5QrcodeScanner = new Html5QrcodeScanner(
        "reader", 
        { 
            fps: 10, 
            qrbox: { width: 250, height: 150 }, // formato retangular ideal para códigos de barras
            experimentalFeatures: {
                useBarCodeDetectorIfSupported: true
            }
        },
        /* verbose= */ false
    );
    
    html5QrcodeScanner.render(onScanSuccess, onScanFailure);

    // 4. Evento para o botão de busca manual (Fins de teste)
    document.getElementById("btn-manual").addEventListener("click", () => {
        const codigo = document.getElementById("barcode-input").value.trim();
        if (codigo) {
            buscarProduto(codigo);
        }
    });
});