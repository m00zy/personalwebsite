import myImage from '../assets/me.JPG';

function Body() {
    return (
        <section className='flex flex-1 items-center py-16 md:py-24'>
            <div className='grid w-full items-center gap-12 md:grid-cols-12 md:gap-16'>
                <div className='md:col-span-7'>
                    <h1 className='text-5xl font-light leading-[1.05] tracking-tight text-neutral-900 md:text-6xl'>
                        Hi, my name is MAXWELL
                    </h1>
                    <p className='mt-7 max-w-md text-lg font-light leading-relaxed text-neutral-500'>
                        I'm a software engineer, with a interdisciplinary background in Computer Science, Bioengineering and Psychology
                    </p>
                </div>
                <div className='md:col-span-5'>
                    <img className='w-full rounded-lg ring-1 ring-neutral-900/5' src={myImage}
                    alt='Individual standing calmly in front of a mountain, with the natural landscape in the background.'/>
                </div>
            </div>
        </section>
    );
}

export default Body;
