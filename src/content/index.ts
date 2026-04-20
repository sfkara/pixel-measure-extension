import React from 'react';
import ReactDOM from 'react-dom';
import Overlay from './overlay';

const App = () => {
    return (
        <Overlay />
    );
};

const rootElement = document.createElement('div');
rootElement.id = 'pixel-measure-overlay';
document.body.appendChild(rootElement);

ReactDOM.render(<App />, rootElement);