'use client';

import Code from 'Com/f-code';

export default function PageClient() {
    return <>
        <p>If editing HTML isn&apos;t an option, or you just prefer working directly in CSS, you can use pseudo-elements to insert the icons.</p>
        <h3>Define Common CSS for All Icons</h3>
        <p>Start by creating a shared rule that ensures all icons display correctly. This sets up the right font and makes sure rendering is smooth and crisp.</p>
        <Code codeLang='CSS'>{`.icon::before {
@ind/* Use the Foricon font family */
@indfont-family: 'Foricon Beta';
}`}</Code>
        <h3>Reference Individual Icons</h3>
        <p>Each icon has a unique unicode value. You can find these values in the icon details panel.</p>
        <p>Once you have them, set the content property in CSS.</p>
        <Code codeLang='CSS'>{`.icon::before {
@indcontent: '\\e212';
@indfont-family: 'Foricon Beta';
@ind/* Example: Unicode for "globe" */
}`}</Code>
        <p>Then apply it in HTML:</p>
        <Code>{`<span class='icon'></span> Globe icon`}</Code>
        <p>Or create a dedicated class for each icon:</p>
        <Code codeLang='CSS'>{`.globe::before {
@indcontent: '\\e212';
}`}</Code>
        <p>Combine it with the icon class for best results:</p>
        <Code>{`<span class='icon globe'></span> Globe icon`}</Code>
        <h3>Adding Duotone Icons</h3>
        <p>Duotone icons require two layers, so we use both <span className='small-code'>::before</span> and <span className='small-code'>::after</span> to stack them neatly.</p>
        <p>First, set position: relative on the base element:</p>
        <Code codeLang='CSS'>{`.icon {
@indposition: relative;
}`}</Code>
        <p>Then extend your rules so both ::before and ::after share the same base styling:</p>
        <Code codeLang='CSS'>{`.icon::before, .icon::after {
@indfont-family: 'Foricon Beta';
}`}</Code>
        <p>Finally, assign unicode values and colors to each layer:</p>
        <Code codeLang='CSS'>{`.icon::before {
@indcontent: '\\e80f'; /* First layer (brush) */
@indcolor: blue;
}
            
.icon::after {
@indcontent: '\\e810'; /* Second layer (brush) */
@indcolor: red;
}`}</Code>
    </>
}