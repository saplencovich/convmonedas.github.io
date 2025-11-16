const apiURL = "https://mindicador.cl/api";
const resultado = document.getElementById("resultado");
const errorMsg = document.getElementById("error");
let chart;

document.getElementById("convertir").addEventListener("click", async () => {

    errorMsg.textContent = "";
    resultado.textContent = "";

    const monto = Number(document.getElementById("monto").value);
    const moneda = document.getElementById("moneda").value;

    if (!monto || monto <= 0) {
        errorMsg.textContent = "Ingrese un monto válido.";
        return;
    }

    if (!moneda) {
        errorMsg.textContent = "Ingrese una moneda.";
        return;
    }

    try {
        const res = await fetch(apiURL);

        if (!res.ok) throw new Error();

        const data = await res.json();
        const valor = data[moneda].valor;
        const convertido = (monto / valor).toFixed(2);

        resultado.textContent = `Resultado: ${convertido} ${moneda.toUpperCase()}`;
        errorMsg.textContent = "";

        cargarGrafico(moneda);

    } catch (err) {
        errorMsg.textContent = "Error: No se pudo obtener la información del sitio.";
    }
});

async function cargarGrafico(moneda) {
    try {
        const res = await fetch(`${apiURL}/${moneda}`);
        if (!res.ok) throw new Error();

        const data = await res.json();
        const ultimos10 = data.serie.slice(0, 10).reverse();
        const labels = ultimos10.map(d => d.fecha.split("T")[0]);
        const valores = ultimos10.map(d => d.valor);

        if (chart) chart.destroy();

        const ctx = document.getElementById("grafico");

        chart = new Chart(ctx, {
            type: "line",
            data: {
                labels,
                datasets: [{
                    label: moneda.toUpperCase(),
                    data: valores,
                    borderColor: "#2d8cf0",
                    borderWidth: 2,
                    fill: false
                }]
            },
            options: {
                plugins: {
                    legend: { display: true },
                    tooltip: { enabled: true },
                    title: { display: false }
                }
            }
        });

    } catch (err) {
        errorMsg.textContent = "Error cargando gráfico.";
    }
}
