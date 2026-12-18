'use client';

import Code from 'Com/f-code';
import Img from 'Com/img';
import image from 'Pub/unicodes.png';
import cssStyle from './page.module.css';

export default function PageClient() {
    return <>
        <h1>Add Icons with CSS Pseudo-elements</h1>
        <p>Want to add icons without changing your HTML? CSS pseudo-elements make it easy. With <span className='small-code'>::before</span> and <span className='small-code'>::after</span>, you can insert icons directly through CSS, giving you more flexibility over how they are displayed and styled.</p>
        <p>Let&apos;s walk through a few ways to make it happen.</p>
        <h3>Set Up the Base Icon Style</h3>
        <p>Before adding individual icons, let&apos;s create a shared CSS rule. This gives every icon a consistent foundation and ensures the correct icon font is used.</p>
        <Code codeLang='CSS'>{`.icon::before {
@ind/* Set the icon font */
@indfont-family: 'Foricon Beta';
}`}</Code>
        <p>This simple rule tells the browser to render the pseudo-element using the <b>Foricon Beta</b> icon font.</p>
        <h3>Add Your First Icon</h3>
        <p>Every icon has its own unique Unicode value. You can find the corresponding value in the icon details panel.</p>
        <Img src={image} className='image'/>
        <p>Once you have found the one you need, assign it to the <span className='small-code'>content</span> property:</p>
        <Code codeLang='CSS'>{`.icon::before {
@indcontent: '\\e212';
@indfont-family: 'Foricon Beta';
@ind/* Example: Unicode for 'globe' */
}`}</Code>
        <p>That&apos;s it! Your pseudo-element is now ready to display the selected icon.</p>
        <h6>See It in Action</h6>
        <p>Apply the icon class to an HTML element:</p>
        <Code
            preview={
                <div className={cssStyle.example_1}>
                    <span></span> Globe icon
                </div>
            }
        >{`<span class='icon'></span> Globe icon`}</Code>
        <p>You can also create dedicated classes for individual icons. This makes your styles easier to reuse and maintain.</p>
        <Code codeLang='CSS'>{`.globe::before {
@indcontent: '\\e212';
}`}</Code>
        <p>Then combine the base icon class with your new icon-specific class:</p>
        <Code
            preview={
                <div className={cssStyle.example_1}>
                    <span></span> Globe icon
                </div>
            }
        >{`<span class='icon globe'></span> Globe icon`}</Code>
        <p>Now you have a reusable setup: the icon class handles the shared styling, while each individual class determines which icon to display.</p>
        <h3>Create Duotone Icons</h3>
        <p>Ready to add a little more visual depth? Duotone icons use two overlapping layers to create a richer, two-tone appearance.</p>
        <p>To achieve this with CSS, we will use both <span className='small-code'>::before</span> and <span className='small-code'>::after</span> pseudo-elements.</p>
        <h6>Prepare the Icon Container</h6>
        <p>First, set up the base class. We will use <span className='small-code'>inline-flex</span> to make alignment easier and <span className='small-code'>position: relative</span> to give the icon layers a positioning reference.</p>
        <Code codeLang='CSS'>{`.icon {
/*Make sure the icon don't fly somewhere else*/
@indposition: relative;
/* Align the icon to be center, regardless of element width */
@inddisplay: inline-flex;
@indjustify-content: center;
}`}</Code>
        <h6>Share the Base Icon Styling</h6>
        <p>Next, apply the icon font to both pseudo-elements. This keeps the two layers consistent.</p>
        <Code codeLang='CSS'>{`.icon::before, .icon::after {
@indfont-family: 'Foricon Beta';
}`}</Code>
        <h6>Add and Style Both Layers</h6>
        <p>Now comes the fun part! Assign a Unicode value to each layer, then customize their colors to create the Duotone effect.</p>
        <Code
            codeLang='CSS'
            preview={
                <div className={cssStyle.example_2}>
                    <span></span> Brush icon
                </div>
            }
        >{`.icon::before {
@indcontent: '\\e80f'; /* Primary layer ('brush' icon) */
@indcolor: blue;
}
            
.icon::after {
@indcontent: '\\e810'; /* Secondary layer ('brush' icon) */
@indposition: absolute;
@indcolor: red;
}`}</Code>
        <p>The <span className='small-code'>::before</span> pseudo-element renders the primary layer, while <span className='small-code'>::after</span> adds the secondary layer on top of it.</p>
        <p>And just like that, you have created a Duotone icon using nothing but CSS!</p>
        <div className='message info'>Keep your base icon styles in one place and define individual icons through separate classes. This makes your icon system easier to scale, reuse, and customize as your project grows.</div>
    </>
}