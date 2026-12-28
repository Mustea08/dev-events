import Image from 'next/image';
import Link from 'next/link';
const Navbar = () => {
    return (
        <header>
            <nav className="container">
                <Link href="/" className="logo">
                    <Image src="/icons/logo.png" alt="EventHub logo" width={24} height={24} />
                    <p>DevEvent</p>
                </Link>
                <ul>
                    <Link href={'/'}>Home</Link>
                    <Link href={'/events'}>Events</Link>
                    <Link href={'/create-events'}>Create Event</Link>
                </ul>
            </nav>
        </header>
    );
};

export default Navbar;
