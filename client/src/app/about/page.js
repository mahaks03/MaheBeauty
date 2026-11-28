export const metadata = {
    title: "About | Mahe Beauty",
};

export default function About() {
    return (
        <main className="about-page">
            <p className="small-heading">OUR STORY</p>
            <h1>About Mahe Beauty</h1>

            <p>
                Mahe Beauty was started with one simple belief: beauty begins
                with you. We bring together makeup, skincare, haircare and
                fragrances that help you feel confident and effortlessly yourself.
            </p>

            <div className="about-grid">
                <div>
                    <h3>Genuine Products</h3>
                    <p>Every product is carefully picked and 100% authentic.</p>
                </div>

                <div>
                    <h3>Secure Shopping</h3>
                    <p>Pay online safely or choose Cash on Delivery.</p>
                </div>

                <div>
                    <h3>Easy Returns & Cancellation</h3>
                    <p>Cancel your order anytime before it ships.</p>
                </div>
            </div>

            <a href="/ShopAll" className="shop-btn">Start Shopping →</a>
        </main>
    );
};
