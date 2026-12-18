'use client';

import Code from 'Com/f-code';
import Img from 'Com/img';
import image from 'Pub/unicodes.png';
import cssStyle from './page.module.css';

export default function PageClient() {
    return <>
        <h1>Add Icons with CSS Pseudo-elements</h1>
        <p>Want to add icons without touching your HTML? CSS pseudo-elements make it easy. With ::before and ::after, you can insert icons directly through your stylesheets, keeping your markup clean while giving you plenty of room to customize their appearance.</p>
        <p>In this guide, we will walk through how to add individual icons, create reusable icon classes, and layer two icons together to achieve a duotone effect.</p>
        <h3>Set Up Your Icon Styles</h3>
        <p>Before adding individual icons, let&apos;s establish a shared foundation.</p>
        <p>The .icon::before selector targets the ::before pseudo-element of any element with the icon class. By assigning the Foricon Beta font family, we tell the browser to render our custom icon glyphs instead of regular text.</p>
        <Code codeLang='CSS'>{`.icon::before {
@ind/* Set the icon font */
@indfont-family: 'Foricon Beta';
}`}</Code>
        <h3>Reference Individual Icons</h3>
        <p>Each icon has a unique unicode value. You can find these values in the icon details panel.</p>
        <Img src={image} className='image'/>
        <p>Once you have them, set the content property in CSS.</p>
        <Code codeLang='CSS'>{`.icon::before {
@indcontent: '\\e212';
@indfont-family: 'Foricon Beta';
@ind/* Example: Unicode for 'globe' */
}`}</Code>
        <p>Then apply it in HTML:</p>
        <Code
            preview={
                <div className={cssStyle.example_1}>
                    <span></span> Globe icon
                </div>
            }
        >{`<span class='icon'></span> Globe icon`}</Code>
        <p>Or create a dedicated class for each icon:</p>
        <Code codeLang='CSS'>{`.globe::before {
@indcontent: '\\e212';
}`}</Code>
        <p>Combine it with the icon class for best results:</p>
        <Code
            preview={
                <div className={cssStyle.example_1}>
                    <span></span> Globe icon
                </div>
            }
        >{`<span class='icon globe'></span> Globe icon`}</Code>
        <h3>Adding Duotone Icons</h3>
        <p>Duotone icons require two layers, so we use both <span className='small-code'>::before</span> and <span className='small-code'>::after</span> to stack them neatly.</p>
        <p>First, set up the base element:</p>
        <Code codeLang='CSS'>{`.icon {
@indposition: relative;
@inddisplay: inline-flex;
@indalign-items: center;
@indjustify-content: center;
}`}</Code>
        <p>Then extend your rules so both <span className='small-code'>::before</span> and <span className='small-code'>::after</span> share the same base styling, don&apos;t forget to add <span className='small-code'>position: absolute</span> for <span className='small-code'>::after</span></p>
        <Code codeLang='CSS'>{`.icon::before, .icon::after {
@indfont-family: 'Foricon Beta';
}`}</Code>
        <p>Finally, assign unicode values and colors to each layer:</p>
        <Code
            codeLang='CSS'
            preview={
                <div className={cssStyle.example_2}>
                    <span></span> Brush icon
                </div>
            }
        >{`.icon::before {
@indcontent: '\\e80f'; /* Primary layer (brush) */
@indcolor: blue;
}
            
.icon::after {
@indcontent: '\\e810'; /* Secondary layer (brush) */
@indposition: absolute;
@indcolor: red;
}`}</Code>
    </>
}