import './Footer.css'

export default function Footer() {
    return (
        <footer>
            <div className="wavy-divider"></div>
            <div className='footer-text'>
                <p>
                    fishlist <wa-icon name="code-commit"></wa-icon>
                    <a href={`https://codeberg.org/fenna/wishlist/commit/${__GIT_SHA__}`} target='blank'>
                        {__GIT_SHA__}
                    </a>
                </p>
                <p>(c) 2026 <a href="https://fenna.net" target='blank'>fenna.net</a></p>
            </div>
        </footer>
    );
}