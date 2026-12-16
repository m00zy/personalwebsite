function Footer () {
    return (
        <footer className='border-t border-neutral-200/70 py-10'>
            <div className='flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between'>
                <div className='space-y-1.5 text-sm font-light text-neutral-500'>
                    <p>Business: <a className='text-neutral-700 underline-offset-4 transition-colors duration-300 hover:text-neutral-900 hover:underline' href='mailto:maxwellzhudev@gmail.com'>maxwellzhudev@gmail.com</a> </p>
                    <p>Personal: <a className='text-neutral-700 underline-offset-4 transition-colors duration-300 hover:text-neutral-900 hover:underline' href='mailto:maxwellzhu123@gmail.com'>maxwellzhu123@gmail.com</a> </p>
                </div>
                <div className="flex items-center gap-5 text-lg text-neutral-400">
                    <a href="https://www.linkedin.com/in/maxwell-zhu-1a292b142/" target="_blank" rel="noreferrer" aria-label="LinkedIn"
                        className="transition-colors duration-300 hover:text-neutral-900">
                        <i className="fab fa-linkedin"></i>
                    </a>
                    <a href="https://github.com/m00zy" target="_blank" rel="noreferrer" aria-label="GitHub"
                    className="transition-colors duration-300 hover:text-neutral-900">
                        <i className="fab fa-github"></i>
                    </a>
                </div>
            </div>
        </footer>
    )
}

export default Footer;
