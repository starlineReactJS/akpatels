import { forwardRef, useState } from 'react';

const Wrapper = ({ labelClass = "", label = "", required, error, wrapperClass = "", children }) => {
    return (
        <div className={`form-wrapper ${wrapperClass}`}>
            {label && (
                <label className={`common-input-label ${labelClass}`}>{label} {required && <span className="common-input-required" style={{color:"#ff0000"}}> *</span>}</label>
            )}
            {children}
            {error && <span className="invalid-feedback">{error}</span>}
        </div>
    )
}

const Text = forwardRef(({
    name = "",
    type = "text",
    value = "",
    placeholder = "",
    inputMode = "",
    label = "",
    error = "",
    className = "",
    maxLength = undefined,
    onChange,
    ...inputProps
}, ref) => {

    const handleChange = (e) => {
        let { value } = e.target;

        value = value.replace(/^\s+/, "");

        value = value.replace(/\s{2,}/g, " ");

        if (inputMode === "numeric" && !/^\d*$/.test(value)) return;
        if (inputMode === "alphabet" && !/^[a-zA-Z\s]*$/.test(value)) return;
        e.target.value = value;

        onChange?.(e);
    };

    return (
        <input
            ref={ref}
            name={name}
            value={value}
            type={type}
            onChange={handleChange}
            placeholder={placeholder}
            maxLength={maxLength}
            inputMode={inputMode === "numeric" ? "numeric" : undefined}
            className={`${className} input-common-input ${error ? "is-invalid" : ""}`}
            {...inputProps}
        />
    );
});
const Select = forwardRef(({
    name,
    value,
    label = "",
    error = "",
    className = "",
    onChange,
    children,
    ...props
}, ref) => {

    return (
        <select ref={ref} className={`${className} common-select ${error ? 'is-invalid' : ''}`} id={name} name={name} value={value} onChange={onChange} {...props}>{children}</select>
    );
});
const File = forwardRef(({ name, label = "", error = "", className = "", onChange, ...props }, ref) => {
    return (
        <input ref={ref} name={name} type="file" onChange={onChange} className={`${className} input-common-file ${error ? "is-invalid" : ""}`} {...props} />
    );
});
const TextAria = forwardRef(({ name, label = "", row, value, error = "", className = "", onChange, ...props }, ref) => {
    const handleChange = (e) => {
        let { value } = e.target;

        value = value.replace(/^\s+/, "");
        value = value.replace(/\s{2,}/g, " ");
        e.target.value = value;

        onChange?.(e);
    };
    return (
        <textarea className={`${className} common-text-aria ${error ? 'is-invalid' : ''}`} id={name} ref={ref} name={name} onChange={handleChange} value={value} rows={row} {...props} />
    );
});
const Password = forwardRef(({
    name,
    value,
    placeholder = "",
    label = "",
    error = "",
    className = "",
    maxLength = undefined,
    onChange,
    buttonStyle = {},
    ...props
}, ref) => {

    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="password-input-container d-flex">
            <input
                ref={ref}
                name={name}
                value={value}
                type={showPassword ? "text" : "password"}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={maxLength}
                className={`${className} input-common-input ${error ? "is-invalid" : ""}`}
                {...props}
            />
            <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                style={{ ...buttonStyle }}
            >
                {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                )}
            </button>
        </div>
    );
});

export const CommonForm = {
    Text: ({
        label,
        labelClass,
        required,
        error,
        wrapperClass,
        ...inputProps }) => (
        <Wrapper label={label} labelClass={labelClass} required={required} error={error} wrapperClass={wrapperClass}>
            <Text error={error} {...inputProps} />
        </Wrapper>
    ),
    Select: ({
        label,
        labelClass,
        required,
        error,
        wrapperClass,
        ...inputProps }) => (
        <Wrapper label={label} labelClass={labelClass} required={required} error={error} wrapperClass={wrapperClass}>
            <Select error={error} {...inputProps} />
        </Wrapper>
    ),
    File: forwardRef((props, ref) => (
        <Wrapper {...props}>
            <File {...props} ref={ref} />
        </Wrapper>
    )),
    TextAria: ({
        label,
        labelClass,
        required,
        error,
        className,
        wrapperClass,
        ...inputProps }) => (
        <Wrapper label={label} labelClass={labelClass} required={required} error={error} wrapperClass={wrapperClass}>
            <TextAria error={error} className={className} {...inputProps} />
        </Wrapper>
    ),
    Password: ({
        label,
        labelClass,
        required,
        error,
        wrapperClass,
        ...inputProps }) => (
        <Wrapper label={label} labelClass={labelClass} required={required} error={error} wrapperClass={wrapperClass}>
            <Password error={error} {...inputProps} />
        </Wrapper>
    )
}