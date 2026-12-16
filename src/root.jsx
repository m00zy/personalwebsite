import Header from './components/header';
import Footer from './components/footer';
import { Outlet } from "react-router-dom";



function Root() {
    return (
        <div className='mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 md:px-10'>
            <Header />
            <main className='flex flex-1 flex-col'>
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}

export default Root;
