import Project from '../components/project';

function Projects() {

    const chessProject = {
        'name': 'Interactive Chess Board',
        'url': 'https://chess.maxwellzhudev.com/',
        'githubRepo': 'https://github.com/m00zy/ChessGame',
    }

    const triviaProject = {
        'name': 'Trivia App',
        'url': 'https://trivia.maxwellzhudev.com/',
        'githubRepo': 'https://github.com/m00zy/TriviaApp',
    }

    return (
        <div className='flex flex-1 flex-col justify-center py-16 md:py-24'>
            <ul className='divide-y divide-neutral-200 border-y border-neutral-200'>
                <Project {...chessProject}/>
                <Project {...triviaProject}/>
            </ul>
        </div>
    );
}

export default Projects;
