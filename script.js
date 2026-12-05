const articlesGrid = document.getElementById('articles-grid');

if (articlesGrid) {
    const PROJECT_ID = '4mc5b1jl';
    const DATASET = 'production';
    
    const QUERY = encodeURIComponent(`*[_type == "post"]{
        _id,
        title,
        publishedAt,
        "excerpt": array::join(string::split((pt::text(body)), "")[0..120], "") + "...",
        "imageUrl": mainImage.asset->url
    }`);

    const URL = `https://${PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${DATASET}?query=${QUERY}`;

    async function loadArticles() {
        try {
            const response = await fetch(URL);
            const data = await response.json();
            const posts = data.result;

            articlesGrid.innerHTML = '';

            if (!posts || posts.length === 0) {
                articlesGrid.innerHTML = '<p>Zatiaľ tu nie sú žiadne publikované články.</p>';
                return;
            }

            posts.forEach(post => {
                const date = post.publishedAt 
                    ? new Date(post.publishedAt).toLocaleDateString('sk-SK') 
                    : 'Nový článok';
                const image = post.imageUrl || 'images/Cestovatelsky blog.webp';

                const card = `
                    <article class="article-card">
                        <div class="card-image">
                            <img src="${image}" alt="${post.title}">
                        </div>
                        <div class="article-content">
                            <span class="article-date">${date}</span>
                            <h2>${post.title}</h2>
                            <p>${post.excerpt || ''}</p>
                            <a href="clanok.html?id=${post._id}" class="read-more">Čítať príbeh →</a>
                        </div>
                    </article>
`;
                articlesGrid.innerHTML += card;
            });
        } catch (error) {
            console.error('Chyba:', error);
            articlesGrid.innerHTML = '<p>Nepodarilo sa načítať články.</p>';
        }
    }

    loadArticles();
}

const singleArticleContainer = document.getElementById('single-article');

if (singleArticleContainer) {
    const PROJECT_ID = '4mc5b1jl';
    const DATASET = 'production';

    // ID článku 
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');

    if (!articleId) {
        singleArticleContainer.innerHTML = '<p>Článok sa nenašiel.</p>';
    } else {
        // Vypýtame si konkrétny článok podľa _id 
        const QUERY = encodeURIComponent(`*[_type == "post" && _id == "${articleId}"][0]{
            title,
            publishedAt,
            "imageUrl": mainImage.asset->url,
            "paragraphs": body[].children[].text
        }`);

        const URL = `https://${PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${DATASET}?query=${QUERY}`;

        async function loadSingleArticle() {
            try {
                const response = await fetch(URL);
                const data = await response.json();
                const post = data.result;

                if (!post) {
                    singleArticleContainer.innerHTML = '<p>Tento článok neexistuje.</p>';
                    return;
                }

                document.title = `${post.title} | Cestovateľský blog`;
                const date = post.publishedAt 
                    ? new Date(post.publishedAt).toLocaleDateString('sk-SK') 
                    : '';
                const image = post.imageUrl || 'images/Cestovatelsky blog.webp';

                // Spojíme odseky zo Sanity do HTML značiek <p>
                const contentHtml = post.paragraphs 
                    ? post.paragraphs.map(text => `<p>${text}</p>`).join('') 
                    : '<p>Článok nemá text.</p>';

                singleArticleContainer.innerHTML = `
                    <span class="article-date">${date}</span>
                    <h1>${post.title}</h1>
                    <img src="${image}" alt="${post.title}" class="single-article-img">
                    <div class="single-article-body">
                        ${contentHtml}
                    </div>
                `;
            } catch (error) {
                console.error('Chyba:', error);
                singleArticleContainer.innerHTML = '<p>Nepodarilo sa načítať článok.</p>';
            }
        }

        loadSingleArticle();
    }
}

const loginBtn = document.getElementById('login-btn');

if (loginBtn) {
    loginBtn.addEventListener('click', () => {
        window.open('https://cestovatelsky-blog.sanity.studio/', '_blank');
    });
}


