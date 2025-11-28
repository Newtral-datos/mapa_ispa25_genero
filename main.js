document.addEventListener("DOMContentLoaded", function () {
    mapboxgl.accessToken =
      "pk.eyJ1IjoibmV3dHJhbCIsImEiOiJjazJrcDY4Y2gxMmg3M2JvazU4OXV6NHZqIn0.VO5GkvBq_PSJHvX7T8H9jQ";
  
    const map = new mapboxgl.Map({
      container: "map",
      style: "mapbox://styles/newtral/cmfcdokcl006f01sd20984lhq",
      center: [-3.7038, 40.4168],
      zoom: 5,
    });
  
    map.on("load", function () {
      map.addSource("ispa25_genero-7ytmsy", {
        type: "vector",
        url: "mapbox://newtral.5zw1hc2n",
      });
  
      map.addLayer({
        id: "ispa25_genero-7ytmsy",
        type: "fill",
        source: "ispa25_genero-7ytmsy",
        "source-layer": "mapa_genero",
        paint: {
          "fill-color": [
            "case",
  
            [
              "all",
              ["==", ["get", "GENERO"], "m"],
              ["==", ["get", "TOTAL"], "No ISPA"],
            ],
            "#f3e9ff",
  
            [
              "all",
              ["==", ["get", "GENERO"], "h"],
              ["==", ["get", "TOTAL"], "No ISPA"],
            ],
            "#F8F8BF",
  
            ["==", ["get", "GENERO"], "m"],
            [
              "step",
              ["to-number", ["get", "TOTAL"]],
              "#f3e9ff",
              10001,
              "#ddb9ff",
              30001,
              "#b887ff",
              50001,
              "#7a3dff",
            ],
  
            ["==", ["get", "GENERO"], "h"],
            [
              "step",
              ["to-number", ["get", "TOTAL"]],
              "#F8F8BF",
              10001,
              "#F3F38F",
              30001,
              "#ECEC58",
              50001,
              "#E1E133",
              60001,
              "#E6E61A",
            ],
  
            "#FF5733",
          ],
          "fill-opacity": 0.8,
          "fill-outline-color": "#000000",
        },
      });
  
      const popup = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true,
      });
  
      function showPopup(feature, lngLat) {
        const ayuntamiento = feature.properties.AYUNTAMIENTO || "Desconocido";
        const provincia = feature.properties.PROVINCIA || "Desconocida";
        const nombre = feature.properties.NOMBRE || "Sin información";
        const partido = feature.properties.PARTIDO || "No disponible";
  
        const rawTotalTxt = feature.properties.TOTAL_TXT;
        const sueldo =
          rawTotalTxt === "No han remitido información al ISPA"
            ? "-"
            : rawTotalTxt || "0,00 €";
  
        const dedicacion = feature.properties.DEDICACION || "No especificado";
  
        popup
          .setLngLat(lngLat)
          .setHTML(`
            <div class="popup-container">
              <div class="popup-header">
                <span class="popup-ayuntamiento">${ayuntamiento}</span> 
                <span class="popup-provincia">(${provincia})</span>
              </div>
              <div class="popup-body">
                <div class="popup-nombre"><strong>${nombre}</strong></div>
                <div class="popup-dedicacion">Dedicación: ${dedicacion}</div>
                <div class="popup-partido">${partido}</div>
              </div>
                <div class="popup-sueldo">${sueldo} €</div>
            </div>
          `)
          .addTo(map);
      }
  
      map.on("click", "ispa25_genero-7ytmsy", function (e) {
        if (!e.features || !e.features[0]) return;
        showPopup(e.features[0], e.lngLat);
      });
  
      const salaryFilter = document.getElementById("salaryFilter");
      const salaryValue = document.getElementById("salaryValue");
  
      function updateSalaryValue(value) {
        const formattedSalary = Number(value).toLocaleString("es-ES");
        salaryValue.innerHTML = `<span style="white-space: nowrap;">${formattedSalary} €</span>`;
      }
  
      updateSalaryValue(salaryFilter.value);
  
      function normalizeGenderValue(rawValue) {
        if (!rawValue) return "all";
        if (rawValue === "all") return "all";
        const v = String(rawValue).trim().toLowerCase();
        if (v === "h" || v === "hombre") return "h";
        if (v === "m" || v === "mujer") return "m";
        return "all";
      }
  
      function applyAllFilters() {
        const selectedDedication =
          document.getElementById("dedicationFilter").value;
  
        const radio = document.querySelector(
          'input[name="genderSwitch"]:checked'
        );
        const rawGender = radio ? radio.value : "all";
        const selectedGender = normalizeGenderValue(rawGender);
  
        const salaryThreshold = Number(salaryFilter.value);
  
        let filters = ["all"];
  
        if (selectedDedication !== "all") {
          filters.push(["==", ["get", "DEDICACION"], selectedDedication]);
        }
  
        if (selectedGender !== "all") {
          filters.push(["==", ["get", "GENERO"], selectedGender]);
        }
  
        // aquí ahora filtramos por TOTAL, no por SUELDO
        filters.push([">=", ["to-number", ["get", "TOTAL"]], salaryThreshold]);
  
        map.setFilter("ispa25_genero-7ytmsy", filters);
      }
  
      document
        .getElementById("dedicationFilter")
        .addEventListener("change", applyAllFilters);
  
      salaryFilter.addEventListener("input", function () {
        updateSalaryValue(this.value);
        const min = Number(this.min);
        const max = Number(this.max);
        const percentage = ((this.value - min) / (max - min)) * 100;
        this.style.background = `linear-gradient(to right, #ddd ${percentage}%, #01f3b3 ${percentage}%)`;
        applyAllFilters();
      });
  
      document
        .querySelectorAll('input[name="genderSwitch"]')
        .forEach((input) => {
          input.addEventListener("change", applyAllFilters);
        });
  
      const geocoder = new MapboxGeocoder({
        accessToken: mapboxgl.accessToken,
        mapboxgl: mapboxgl,
        placeholder: "   Buscar ubicación...",
        marker: false,
        flyTo: {
          zoom: 10,
          speed: 0.5,
          curve: 2,
        },
      });
  
      document
        .getElementById("geocoder-container")
        .appendChild(geocoder.onAdd(map));
  
      geocoder.on("result", function () {
        salaryFilter.value = salaryFilter.min;
        updateSalaryValue(salaryFilter.min);
        salaryFilter.style.background =
          "linear-gradient(to right, #ddd 0%, #01f3b3 0%)";
        applyAllFilters();
      });
  
      applyAllFilters();
    });
  });
  