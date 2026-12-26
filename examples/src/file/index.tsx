import { FC, FormEvent, useRef, useState } from "react";

import FileUpload from "@bodynarf/react.components/components/file";
import {
    ElementColor,
    ElementPosition,
    ElementSize,
    LabelConfiguration,
    ValidationState,
    ValidationStatus
} from "@bodynarf/react.components";

const LABEL: LabelConfiguration = { caption: "Avatar:", horizontal: false };

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["The file is too large"] };

const FileExamples: FC = () => {
    const [file1, setFile1] = useState<File | undefined>();
    const [locked, setLocked] = useState(false);
    const [submittedFile, setSubmittedFile] = useState("(no file)");
    const fileRef = useRef<HTMLInputElement>(null);

    const onFileSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const entry = new FormData(event.currentTarget).get("avatar");

        setSubmittedFile(entry instanceof File ? entry.name : "(no file)");
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">File Upload</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <FileUpload placeholder="Choose file..." onValueChange={setFile1} />
                    {file1 ? (
                        <p className="help mt-2">
                            Selected: <strong>{file1.name}</strong> ({(file1.size / 1024).toFixed(1)} KB)
                        </p>
                    ) : null}
                </div>

                {/* Display file name */}
                <div className="box">
                    <p className="subtitle is-5">Display File Name</p>
                    <FileUpload placeholder="Choose file..." displayFileName onValueChange={() => {}} />
                </div>

                {/* With name */}
                <div className="box">
                    <p className="subtitle is-5">With name attribute</p>
                    <FileUpload placeholder="Select document..." name="my-file" displayFileName onValueChange={() => {}} />
                </div>

                {/* Accept filter */}
                <div className="box">
                    <p className="subtitle is-5">Accept Filter</p>
                    <p className="help mb-2">
                        Images only (<code>accept=&quot;image/*&quot;</code>). The list narrows the dialog of the browser, and a file of
                        another type picked in spite of it is not taken: <code>onValueChange</code> receives
                        <code>undefined</code>, a warning is logged in development.
                    </p>
                    <FileUpload placeholder="Choose image..." accept="image/*" displayFileName onValueChange={() => {}} />
                    <p className="help mt-3 mb-2">
                        PDF only (<code>accept=&quot;.pdf&quot;</code>)
                    </p>
                    <FileUpload placeholder="Choose PDF..." accept=".pdf" displayFileName onValueChange={() => {}} />
                </div>

                {/* Alignment */}
                <div className="box">
                    <p className="subtitle is-5">Alignment</p>
                    <p className="help mb-2">Left (default)</p>
                    <FileUpload placeholder="Left aligned" onValueChange={() => {}} />
                    <p className="help mt-3 mb-2">Right</p>
                    <FileUpload placeholder="Right aligned" alignment={ElementPosition.Right} onValueChange={() => {}} />
                </div>

                {/* Boxed */}
                <div className="box">
                    <p className="subtitle is-5">Boxed Style</p>
                    <p className="help mb-2">
                        Select a file: under the button the name of the file and the clear (×) button form one row. The name takes the free
                        width and is cut with an ellipsis, the cross stands at the right end of the row. Both rows are as wide as the widest
                        of them, and the component takes just that width.
                    </p>
                    <FileUpload placeholder="Drop file here or click to browse" boxed onValueChange={() => {}} />
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="columns is-multiline">
                        {[ElementColor.Primary, ElementColor.Info, ElementColor.Success, ElementColor.Warning, ElementColor.Danger].map(
                            (c) => (
                                <div key={c} className="column is-4">
                                    <FileUpload placeholder={c} style={c} onValueChange={() => {}} />
                                </div>
                            )
                        )}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((s) => (
                        <div key={s} className="mb-3">
                            <p className="help mb-1">{s}</p>
                            <FileUpload placeholder={`Size: ${s}`} size={s} onValueChange={() => {}} />
                        </div>
                    ))}
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <FileUpload placeholder="Disabled upload" disabled onValueChange={() => {}} />
                </div>

                {/* Disabled with a selected file */}
                <div className="box">
                    <p className="subtitle is-5">Disabled with a selected file</p>
                    <p className="help mb-2">
                        Select a file, then lock the component: the file name stays and the clear button disappears.
                    </p>
                    <FileUpload placeholder="Choose file..." displayFileName disabled={locked} onValueChange={() => {}} />
                    <button
                        type="button"
                        className={`button ml-2 ${locked ? "is-warning" : "is-light"}`}
                        onClick={() => setLocked((state) => !state)}
                    >
                        {locked ? "Unlock" : "Lock"}
                    </button>
                </div>

                {/* Clear selection */}
                <div className="box">
                    <p className="subtitle is-5">With Clear Button</p>
                    <p className="help mb-2">
                        The clear (×) button appears when a file is selected and the component is not disabled.
                        <code>clearSelectionTitle</code> is its tooltip and accessible name; by default it is &quot;Remove file
                        selection&quot;.
                    </p>
                    <FileUpload
                        placeholder="Choose file..."
                        displayFileName
                        clearSelectionTitle="Remove selected file"
                        onValueChange={() => {}}
                    />
                </div>

                {/* Without the file name */}
                <div className="box">
                    <p className="subtitle is-5">Without the file name</p>
                    <p className="help mb-2">
                        The name of the selected file is shown by default. <code>{"displayFileName={false}"}</code>
                        hides it; the clear (×) button is shown regardless. While a file is selected the button shows
                        <code>fileSelectedCaption</code> instead of <code>placeholder</code>: &quot;Replace file&quot; by default.
                    </p>
                    <FileUpload placeholder="Choose file..." displayFileName={false} onValueChange={() => {}} />

                    <p className="help mt-4 mb-2">
                        The caption can be own, and it works with the name of the file shown too: without the prop the button keeps its{" "}
                        <code>placeholder</code> there.
                    </p>
                    <FileUpload
                        placeholder="Choose file..."
                        fileSelectedCaption="Pick another one"
                        displayFileName
                        onValueChange={() => {}}
                    />
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-4">
                        <code>id</code> ties the label, the hint and the validation message to the file input,
                        <code>name</code> defaults to it and <code>ref</code> points at the input itself.
                        <code>placeholder</code> is the caption of the upload button. <code>required</code> blocks the submit while no file
                        is picked, <code>accept</code> only narrows the dialog. The hint is read through <code>aria-describedby</code>;
                        validation messages replace it, and the
                        <code>Invalid</code> status adds <code>aria-invalid</code>. A focused field is outlined with a ring, whatever
                        brought the focus: the keyboard, a click or the button below.
                    </p>
                    <form onSubmit={onFileSubmit}>
                        <FileUpload
                            ref={fileRef}
                            label={LABEL}
                            id="demo-file-upload"
                            placeholder="Choose a file..."
                            name="avatar"
                            required
                            accept="image/*"
                            hint={{ content: "PNG or JPG up to 5 MB" }}
                        />
                        <div className="buttons mt-2">
                            <button type="submit" className="button is-small is-primary">
                                Submit
                            </button>
                            <button type="button" className="button is-small" onClick={() => fileRef.current?.focus()}>
                                Focus the field
                            </button>
                        </div>
                    </form>
                    <p className="help mt-2">
                        Submitted <code>avatar</code>: <strong>{submittedFile}</strong>
                    </p>
                    <div className="mt-4">
                        <FileUpload placeholder="Choose file..." validationState={INVALID} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FileExamples;
