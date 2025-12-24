const express = require("express");
const axios = require("axios");
const dotenv = require("dotenv");
const path = require("path"); 

dotenv.config();
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

app.get('/random-user', async (req, res) => {
    try {
        const response = await axios.get('https://randomuser.me/api/');
        const user = response.data.results[0];

        let age = user.dob.age;
        let dateOfBirth = new Date(user.dob.date);

        if (age > 50) {
            age = Math.floor(Math.random() * (40 - 20 + 1)) + 20; 

            const currentYear = new Date().getFullYear();
            const birthYear = currentYear - age;
            dateOfBirth = new Date(birthYear, dateOfBirth.getMonth(), dateOfBirth.getDate());
        }

        const userData = {
            firstName: user.name.first,
            lastName: user.name.last,
            gender: user.gender,
            profilePicture: user.picture.large,
            age: age,
            dateOfBirth: dateOfBirth.toLocaleDateString(),
            city: user.location.city,
            country: user.location.country,
            fullAddress: `${user.location.street.number} ${user.location.street.name}`
        };

        const countryData = await getCountryInfo(user.location.country);
        const exchangeRates = await getExchangeRates(countryData.currency);
        const news = await getNewsHeadlines(user.location.country);

        userData.news = news;
        userData.countryInfo = countryData;
        userData.exchangeRates = exchangeRates;
        
        res.json(userData);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch random user' });
    }
});


async function getCountryInfo(countryName) {
    try {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${countryName}`);
        
        const countryData = response.data[0];

        const countryInfo = {
            countryName: countryData.name.common || countryData.name.official,
            capital: countryData.capital ? countryData.capital[0] : 'Not available',
            languages: countryData.languages ? Object.values(countryData.languages).join(', ') : 'Not available',
            currency: countryData.currencies ? Object.keys(countryData.currencies).join(', ') : 'Not available',
            flag: countryData.flags ? countryData.flags.svg : null
        };

        return countryInfo;
    } catch (error) {
        console.error('Error fetching country data:', error.message);
        return {
            countryName: countryName,
            capital: 'Data not available',
            languages: 'Data not available',
            currency: 'Data not available',
            flag: null
        };
    }
}

async function getExchangeRates(currencyCode) {
    try {
        const apiKey = process.env.EXCHANGE_API_KEY;
        const response = await axios.get(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/${currencyCode.toUpperCase()}`);
        
        const rates = response.data.conversion_rates;

        const exchangeData = {
            USD: rates.USD || 'Rate not available',
            KZT: rates.KZT || 'Rate not available',
            baseCurrency: currencyCode.toUpperCase()
        };

        return exchangeData;
    } catch (error) {
        console.error('Error fetching exchange rates:', error.message);
        return {
            USD: 'Rate not available',
            KZT: 'Rate not available',
            baseCurrency: currencyCode.toUpperCase()
        };
    }
}

async function getNewsHeadlines(countryName) {
    try {
        const apiKey = process.env.NEWS_API_KEY;
        const response = await axios.get(`https://newsapi.org/v2/everything?q=${countryName}&language=en&pageSize=6&apiKey=${apiKey}`);
        
        const articles = response.data.articles.map(article => ({
            title: article.title,
            image: article.urlToImage || 'No image available', 
            description: article.description || 'No description available',
            url: article.url
        }));

        return articles;
    } catch (error) {
        console.error('Error fetching news:', error.message);
        return [];
    }
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html')); 
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
