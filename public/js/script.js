document.getElementById("load-user").addEventListener("click", async () => {
    try {
        const response = await fetch("/random-user");
        const data = await response.json();

        document.getElementById("user-info").classList.remove("hidden");
        document.getElementById("profile-picture").src = data.profilePicture;
        document.getElementById("user-name").textContent = `${data.firstName} ${data.lastName}`;
        document.getElementById("user-gender").textContent = data.gender;
        document.getElementById("user-age").textContent = data.age;
        document.getElementById("user-dob").textContent = data.dateOfBirth;
        document.getElementById("user-location").textContent = data.city;
        document.getElementById("user-address").textContent = data.fullAddress;

        document.getElementById("country-name").textContent = data.countryInfo.countryName;
        document.getElementById("capital").textContent = data.countryInfo.capital;
        document.getElementById("languages").textContent = data.countryInfo.languages;
        document.getElementById("currency").textContent = data.countryInfo.currency;
        document.getElementById("flag").src = data.countryInfo.flag;

        document.getElementById("usd-rate").textContent = `1 ${data.countryInfo.currency} = ${data.exchangeRates.USD} USD`;
        document.getElementById("kzt-rate").textContent = `1 ${data.countryInfo.currency} = ${data.exchangeRates.KZT} KZT`;

        const newsList = document.getElementById("news-list");
        newsList.innerHTML = "";
        data.news.forEach(news => {
            const newsCard = document.createElement("div");
            newsCard.classList.add("news-card");
            newsCard.innerHTML = `
                <img src="${news.image}" alt="News Image">
                <a href="${news.url}" target="_blank">${news.title}</a>
                <p>${news.description}</p>
            `;
            newsList.appendChild(newsCard);
        });
    } catch (error) {
        console.error('Error fetching user data:', error);
    }
});
