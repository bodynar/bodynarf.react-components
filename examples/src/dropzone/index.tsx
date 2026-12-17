import { FC, FormEvent, useRef, useState } from "react";

import Dropzone from "@bodynarf/react.components/components/dropzone";
import { ElementColor, ElementSize, Icon, ValidationState, ValidationStatus } from "@bodynarf/react.components";


const formatBytes = (bytes: number): string => {
    if (bytes === 0) {
        return "0 B";
    }

    const units = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));

    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
};

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["The files could not be uploaded"] };

const DropzoneExamples: FC = () => {
    const [files, setFiles] = useState<File[]>([]);
    const [submittedNames, setSubmittedNames] = useState("");
    const [rejectedNames, setRejectedNames] = useState("");
    const zoneRef = useRef<HTMLDivElement>(null);

    const onFilesSubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        const names = Array.from(new FormData(event.currentTarget).getAll("attachments"))
            .map(entry => (entry instanceof File ? entry.name : entry));

        setSubmittedNames(names.join(", "));
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Dropzone</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <p className="help mb-2">Drag files over the area or click to browse.</p>
                    <Dropzone onValueChange={setFiles} />
                    {files.length > 0 && (
                        <ul className="help mt-2">
                            {files.map(file => (
                                <li key={file.name}>
                                    <strong>{file.name}</strong> ({formatBytes(file.size)})
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Text & description */}
                <div className="box">
                    <p className="subtitle is-5">Custom text &amp; description</p>
                    <Dropzone
                        text="Drop your documents"
                        description="PDF, DOCX or images up to 10 MB"
                        onValueChange={() => {}}
                    />
                </div>

                {/* Single file */}
                <div className="box">
                    <p className="subtitle is-5">Single file (no multiple)</p>
                    <Dropzone
                        text="Choose a single file"
                        onValueChange={(picked) => setFiles(picked)}
                    />
                </div>

                {/* Multiple files */}
                <div className="box">
                    <p className="subtitle is-5">Multiple files</p>
                    <Dropzone
                        multiple
                        text="Drop one or more files"
                        onValueChange={setFiles}
                    />
                </div>

                {/* Accept filter */}
                <div className="box">
                    <p className="subtitle is-5">Accept filter</p>
                    <p className="help mb-2">Images only (<code>accept=&quot;image/*&quot;</code>) — dragging a non-image shows the reject state.</p>
                    <Dropzone
                        accept="image/*"
                        text="Drop images here"
                        description="PNG, JPG, GIF, SVG..."
                        onValueChange={setFiles}
                    />
                </div>

                {/* Accept by extensions */}
                <div className="box">
                    <p className="subtitle is-5">Accept by extensions</p>
                    <p className="help mb-2">
                        PDF or DOCX only (<code>accept=&quot;.pdf,.docx&quot;</code>). Files are checked after the drop:
                        nothing is rejected while dragging, and a file that does not match is skipped.
                        Every skipped file is reported through <code>onReject</code>.
                    </p>
                    <Dropzone
                        accept=".pdf,.docx"
                        text="Drop a PDF or DOCX here"
                        onValueChange={setFiles}
                        onReject={(rejected) => setRejectedNames(rejected.map(file => file.name).join(", ") || "none")}
                    />
                    <p className="help mt-2">Rejected: <strong>{rejectedNames || "none so far"}</strong></p>
                </div>

                {/* Custom slots */}
                <div className="box">
                    <p className="subtitle is-5">Custom slots (Idle / Accept / Reject)</p>
                    <p className="help mb-2">Drag an image (accept) vs. a non-image (reject) to see different content.</p>
                    <Dropzone accept="image/*" onValueChange={setFiles}>
                        <Dropzone.Idle>
                            <Icon name="cloud-arrow-up" />
                            <span>Drag <strong>images</strong> here</span>
                        </Dropzone.Idle>
                        <Dropzone.Accept>
                            <Icon name="check-lg" />
                            <span>Looks good — drop to upload!</span>
                        </Dropzone.Accept>
                        <Dropzone.Reject>
                            <Icon name="x-lg" />
                            <span>Only image files are allowed</span>
                        </Dropzone.Reject>
                    </Dropzone>
                </div>

                {/* Colors */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="columns is-multiline">
                        {[
                            ElementColor.Primary,
                            ElementColor.Info,
                            ElementColor.Success,
                            ElementColor.Warning,
                            ElementColor.Danger,
                        ].map(c => (
                            <div key={c} className="column is-4">
                                <Dropzone
                                    style={c}
                                    text={c}
                                    onValueChange={() => {}}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map(s => (
                        <div key={s} className="mb-3">
                            <p className="help mb-1">{s}</p>
                            <Dropzone size={s} text={`Size: ${s}`} onValueChange={() => {}} />
                        </div>
                    ))}
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <Dropzone disabled text="Disabled dropzone" onValueChange={() => {}} />
                </div>

                {/* Keyboard */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard</p>
                    <p className="help mb-2">
                        The zone is a button: <kbd>Tab</kbd> to it, then <kbd>Enter</kbd> or <kbd>Space</kbd> opens
                        the file dialog. A <code>disabled</code> zone leaves the Tab order and is announced as
                        disabled. A file picked in the dialog is checked against <code>accept</code> and skipped
                        when it does not match.
                    </p>
                    <Dropzone text="Tab here and press Enter" onValueChange={setFiles} />
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-4">
                        <code>id</code> ties the hint and the validation message to the zone, and <code>ref</code>
                        points at the zone. <code>name</code> is the name of the hidden file input that a form
                        submits; set it together with <code>id</code> so that the zone and the input get different
                        identifiers. The hint is read through <code>aria-describedby</code>; validation messages
                        replace it, and the <code>Invalid</code> status adds <code>aria-invalid</code>.
                    </p>
                    <form onSubmit={onFilesSubmit}>
                        <Dropzone
                            ref={zoneRef}
                            id="demo-dropzone"
                            name="attachments"
                            multiple
                            text="Drop files here or press Enter"
                            hint={{ content: "Up to 10 files" }}
                            onValueChange={setFiles}
                        />
                        <div className="buttons mt-2">
                            <button type="submit" className="button is-small is-primary">Submit</button>
                            <button type="button" className="button is-small" onClick={() => zoneRef.current?.focus()}>
                                Focus the zone
                            </button>
                        </div>
                    </form>
                    <p className="help mt-2">
                        Submitted <code>attachments</code>: <strong>{submittedNames || "(none)"}</strong>
                    </p>
                    <div className="mt-4">
                        <Dropzone
                            validationState={INVALID}
                            text="Files with an error"
                            onValueChange={() => {}}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DropzoneExamples;
