import {render, screen} from '@testing-library/react';
import userEvent from './testing-Library/user-event';
import {Page} from 'bookstore-front/app/crear/page.tsx';


const setup = () => {
    const user = userEvent.setup();
    render(<Page />);

    const heading = screen.getByRole('heading', {name: /authors/i});
    const nameInput = screen.getByRole('textbox', {name: /name/i});
    const emailInput = screen.getByRole('textbox', {name: /email/i});
    const submitButton = screen.getByRole('button', {name: /submit/i});


}