import { Helmet } from "react-helmet-async";

function SEO({ title, description, image }) {
    const siteName = "StreamZone";
    const pageTitle = title
        ? `${title} | ${siteName}`
        : "Discover Movies & TV Shows";

    const pageDescription =
        description ||
        "Discover trending movies, popular TV series and your next favourite entertainment on StreamZone.";

    return (
        <Helmet>
            <title>{pageTitle}</title>
            <meta name="description" content={pageDescription} />
            <meta property="og:title" content={pageTitle} />
            <meta property="og:description" content={pageDescription} />
            <meta property="og:type" content="website" />
            {image && <meta property="og:image" content={image} />}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={pageTitle} />
            <meta name="twitter:description" content={pageDescription} />
            {image && <meta name="twitter:image" content={image} />}
        </Helmet>
    );
}

export default SEO;
