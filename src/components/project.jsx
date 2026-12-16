export default function Project ({ name, url, githubRepo }) {
    return (
        <li className='group flex flex-col gap-2 py-9 sm:flex-row sm:items-baseline sm:justify-between md:py-11'>
            <a className='text-2xl font-light tracking-tight text-neutral-900 transition-colors duration-300 hover:text-blue-700 md:text-3xl' href={url}>{name}</a>
            <a className='text-[13px] uppercase tracking-[0.14em] text-neutral-400 transition-colors duration-300 hover:text-neutral-900' href={githubRepo}>See on Github</a>
        </li>
    );
}
