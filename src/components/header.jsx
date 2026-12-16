import resume from '../assets/Resume.pdf';
import { Link, NavLink } from "react-router-dom";

function Header() {
    const navLinkClass = ({ isActive }) =>
        `text-[13px] uppercase tracking-[0.14em] transition-colors duration-300 hover:text-neutral-900 ${
            isActive ? 'text-neutral-900' : 'text-neutral-500'
        }`;

    return (
        <header className='flex items-center justify-between border-b border-neutral-200/70 py-7'>
            <Link to={``} className='text-[13px] font-medium uppercase tracking-[0.22em] text-neutral-900'>
                Maxwell Zhu
            </Link>
            <nav className='flex items-center gap-8 md:gap-10'>
                <NavLink className={navLinkClass} to={``} end>Home</NavLink>
                <NavLink className={navLinkClass} to={`projects`}>Projects</NavLink>
                <a className='text-[13px] uppercase tracking-[0.14em] text-neutral-500 transition-colors duration-300 hover:text-neutral-900' href={resume} target="_blank" rel="noreferrer">Resume</a>
            </nav>
        </header>
    );
}

export default Header;
