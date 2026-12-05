import "../public/stylesheets/formItems.css";
import { useRef, useEffect, useState, useId } from "react";
import * as Utils from "../utils/utils";

import type { StringMap } from "../types/utilityTypes";
import { assertInstanceOf, assertBoolean, assertNumber, assertString, assertEquals } from "../types/assertions";

type AlignOptions = "left" | "center" | "right";

type Disableable<T> = (Partial<T> & { disabled: true }) | (T & { disabled?: false });

type FormType<FieldType> = {
	onFinish?: (values: FieldType) => void;
	onFinishFailed?: (values: FieldType, errorFields: { [key: string]: string }) => void;
	accessor: FormAccessorType<FieldType>;
	children?: React.ReactNode;
	initialValues?: Partial<FieldType>;
};
type InputType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	onChange?: (val: string) => void;
	onBlur?: (val: string) => void;
	onInput?: React.InputEventHandler;
	align?: AlignOptions;
	shown?: boolean;
	pattern?: string;
	disabled?: boolean;
	defaultValue?: string;
	minLength?: number;
	maxLength?: number;
}>;
type NumberInputType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	min?: number;
	max?: number;
	disabled?: boolean;
	onChange?: (val: number) => void;
	align?: AlignOptions;
	shown?: boolean;
	buttons?: boolean;
	defaultValue?: number;
	value?: number | "";
}>;
type SelectType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	options: { label: string; value: string }[];
	onChange?: (val: string) => void;
	align?: AlignOptions;
	shown?: boolean;
	multiple?: boolean;
	defaultValue?: string | string[];
}>;
type CheckboxType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	onChange?: (val: boolean) => void;
	align?: AlignOptions;
	shown?: boolean;
	defaultValue?: boolean;
	value?: boolean;
}>;
type TextAreaType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	disabled?: boolean;
	onChange?: (val: string) => void;
	align?: AlignOptions;
	shown?: boolean;
	defaultValue?: string;
}>;
type RadioType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	value: string;
	required?: boolean;
	message?: string;
	disabled?: boolean;
	onChange?: (val: boolean) => void;
	align?: AlignOptions;
	shown?: boolean;
	defaultValue?: string;
	checked?: boolean;
}>;
type SliderType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	disabled?: boolean;
	onChange?: (val: number) => void;
	align?: AlignOptions;
	shown?: boolean;
	defaultValue?: number;
	checked?: boolean;
	min: number;
	max: number;
}>;
type MultiTextSelectOption = string | { label: string; value: string };
type NormalizedOption = { label: string; value: string };
type MultiTextSelectType<FieldType> = Disableable<{
	title: string | React.ReactElement;
	name: StringMap<FieldType>;
	required?: boolean;
	message?: string;
	options?: MultiTextSelectOption[];
	placeholder?: string;
	allowCustom?: boolean;
	valueFormat?: "csv" | "array";
	disabled?: boolean;
	onChange?: (val: string[]) => void;
	align?: AlignOptions;
	shown?: boolean;
	defaultValue?: string | string[] | null;
	value?: string | string[] | null;
}>;
type FormAccessorType<FieldType> = {
	getFieldValue<K extends string & keyof FieldType>(id: K): FieldType[K];
	setFieldValue<K extends string & keyof FieldType>(id: K, newValue: FieldType[K]): void;
	setFormValues(values: Partial<FieldType>): void;

	resetFields(): void;
};

// TODO: implement onFinishFailed
function Form<FieldType extends object>(props: FormType<NoInfer<FieldType>>): React.ReactElement {
	const onFinish = props.onFinish ?? (() => {});
	const accessor = props.accessor;
	const initialValues = props.initialValues;

	function onSubmit(event: React.FormEvent<HTMLFormElement>): void {
		event.preventDefault();
		// :eyes:
		const formValues: FieldType = {} as FieldType;

		const target = event.target;

		assertInstanceOf(target, HTMLFormElement);

		for (const input of target) {
			// :eyes:
			const name = (input as { name?: string }).name;
			if (!name) {
				continue;
			}

			const key = name as string & keyof FieldType;

			if (Object.hasOwn(formValues, key)) {
				assertEquals(formValues[key], accessor.getFieldValue(key));
				continue;
			}

			formValues[key] = accessor.getFieldValue(key);
		}

		onFinish(formValues);
	}

	const children = props.children;

	useEffect(() => {
		if (!initialValues) {
			return;
		}

		const DELAY = 50;

		setTimeout(() => {
			accessor.setFormValues(initialValues);
		}, DELAY);
	}, []);

	return <form onSubmit={onSubmit}>{children}</form>;
}
// TODO: implement required fields
function Input<FieldType>(props: InputType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	const message = props.message ?? "";
	const onChange = props.onChange ?? (() => {});
	const onBlur = props.onBlur ?? (() => {});
	const align = props.align ?? "left";
	const pattern = props.pattern;
	const disabled = props.disabled;
	const defaultValue = props.defaultValue;

	const input = useRef(null);

	function handleChange(e: React.ChangeEvent): void {
		const target = e.target;

		assertInstanceOf(target, HTMLInputElement);

		const newVal = target.value;

		onChange(newVal);
	}
	function handleBlur(e: React.ChangeEvent): void {
		const target = e.target;

		assertInstanceOf(target, HTMLInputElement);

		const newVal = target.value;

		onBlur(newVal);
	}

	return (
		<>
			<div
				className="input input__text"
				style={{
					textAlign: align,
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={name}
					>
						{title}
					</label>
				)}
				<input
					id={name}
					name={name}
					ref={input}
					type="text"
					pattern={pattern}
					onChange={handleChange}
					onBlur={handleBlur}
					required={required}
					disabled={disabled}
					defaultValue={defaultValue}
				/>
				<p className="message">{message}</p>
			</div>
		</>
	);
}
// TODO: check out oninvalid for error message
function NumberInput<FieldType>(props: NumberInputType<FieldType>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	const message = props.message;

	const min = props.min ?? 0;
	const max = props.max ?? Infinity;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "center";
	const buttons = props.buttons ?? true;
	const disabled = props.disabled;
	const isControlled = props.value !== undefined;
	const defaultValue = props.defaultValue !== undefined ? props.defaultValue : props.min !== undefined ? min : undefined;
	const value = props.value;

	const input = useRef<HTMLInputElement>(null);
	const [focused, setFocused] = useState(false);
	const [text, setText] = useState(() =>
		value !== undefined && value !== "" ? String(value) : defaultValue !== undefined ? String(defaultValue) : "",
	);

	useEffect(() => {
		if (!focused && isControlled) {
			setText(value === "" || value === undefined ? "" : String(value));
		}
	}, [value, focused, isControlled]);

	function clamp(n: number): number {
		if (n > max) {
			return max;
		}
		if (n < min) {
			return min;
		}
		return n;
	}

	function commitNumber(n: number): void {
		const next = clamp(n);
		setText(String(next));
		if (input.current) {
			input.current.value = String(next);
		}
		onChange(next);
	}

	function updateInputValue(delta: number): void {
		if (!input.current) {
			return;
		}

		const base = input.current.value === "" ? 0 : Utils.toNumber(input.current.value);
		commitNumber(base + delta);
	}

	function handleChange(e: React.ChangeEvent): void {
		const target = e.target;
		assertInstanceOf(target, HTMLInputElement);

		const raw = target.value;
		setText(raw);

		// Allow empty (and lone minus) while typing; commit on blur.
		if (raw === "" || raw === "-") {
			return;
		}

		const parsed = Number(raw);
		if (Number.isNaN(parsed)) {
			return;
		}
		onChange(clamp(parsed));
	}

	function handleBlur(): void {
		setFocused(false);
		if (text === "" || text === "-" || Number.isNaN(Number(text))) {
			commitNumber(0);
			return;
		}
		commitNumber(Number(text));
	}

	return (
		<>
			<div
				className="input input__number"
				style={{
					textAlign: align,
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={name}
					>
						{title}
					</label>
				)}
				<div>
					{buttons && (
						<button
							type="button"
							className="changeButton changeButton__decrement"
							onClick={() => {
								updateInputValue(-1);
							}}
							disabled={disabled}
						>
							-
						</button>
					)}
					<input
						ref={input}
						id={name}
						name={name}
						type="number"
						min={min}
						max={max}
						onChange={handleChange}
						onFocus={() => {
							setFocused(true);
							if (text === "0" || value === 0) {
								setText("");
								if (input.current) {
									input.current.value = "";
								}
							}
						}}
						onBlur={handleBlur}
						required={required}
						disabled={disabled}
						value={text}
					/>
					{buttons && (
						<button
							type="button"
							className="changeButton changeButton__increment"
							onClick={() => {
								updateInputValue(1);
							}}
							disabled={disabled}
						>
							+
						</button>
					)}
				</div>
				<p className="message">{message}</p>
			</div>
		</>
	);
}
function Select<FieldType>(props: SelectType<FieldType>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	// TODO: remove?
	// const message = props.message ?? `Please input ${title}`;
	const options = props.options ?? [];
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "left";
	const multiple = props.multiple;
	const defaultValue = props.defaultValue;

	const select = useRef(null);

	const optionElements = options.map(function (item: { label: string; value: string }, index) {
		return (
			<option value={item.value} key={item.value}>
				{item.label}
			</option>
		);
	});

	function handleChange(event: React.ChangeEvent): void {
		const target = event.target;

		assertInstanceOf(target, HTMLSelectElement);

		onChange(target.value);
	}

	return (
		<>
			<div
				className="input input__select"
				style={{
					textAlign: align,
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={name}
					>
						{title}
					</label>
				)}
				<select
					ref={select}
					id={name}
					name={name}
					defaultValue={defaultValue}
					required={required}
					multiple={multiple}
					onChange={handleChange}
					size={multiple ? options.length : undefined}
				>
					{optionElements}
				</select>
			</div>
		</>
	);
}
function Checkbox<FieldType>(props: CheckboxType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "left";
	const shown = props.shown ?? true;
	const disabled = props.disabled;
	const defaultValue = props.defaultValue;

	const checkbox = useRef<HTMLInputElement>(null);

	function handleChange(event: React.ChangeEvent): void {
		const target = event.target;

		assertInstanceOf(target, HTMLInputElement);

		onChange(target.checked);
	}

	return (
		<>
			<div
				className="input input__checkbox"
				style={{
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={name}
					>
						{title}
					</label>
				)}
				<input
					ref={checkbox}
					id={name}
					name={name}
					type="checkbox"
					onChange={handleChange}
					checked={defaultValue}
					disabled={disabled}
				/>
			</div>
		</>
	);
}
function TextArea<FieldType>(props: TextAreaType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	const disabled = props.disabled;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "left";
	const defaultValue = props.defaultValue;

	const textbox = useRef(null);

	function handleChange(event: React.ChangeEvent): void {
		const target = event.target;

		assertInstanceOf(target, HTMLTextAreaElement);

		onChange(target.value);
	}

	return (
		<>
			<div
				className="input input__textarea"
				style={{
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={name}
					>
						{title}
					</label>
				)}
				<textarea
					ref={textbox}
					id={name}
					name={name}
					onChange={handleChange}
					defaultValue={defaultValue}
					required={required}
					disabled={disabled}
				/>
			</div>
		</>
	);
}
function Radio<FieldType>(props: RadioType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const value = props.value;
	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	const disabled = props.disabled;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "center";
	const defaultValue = props.defaultValue;
	const checked = props.checked;

	const radio = useRef(null);

	function handleChange(event: React.ChangeEvent): void {
		const target = event.target;

		assertInstanceOf(target, HTMLInputElement);

		onChange(target.checked);
	}

	return (
		<>
			<div
				className="input input__radio"
				style={{
					display: shown ? "inherit" : "none",
				}}
			>
				<label
					style={{
						textAlign: align,
					}}
					htmlFor={`${name}-${value}`}
				>
					{title}
					<input
						ref={radio}
						type="radio"
						id={`${name}-${value}`}
						name={name}
						value={value}
						onChange={handleChange}
						defaultValue={defaultValue}
						checked={checked}
						required={required}
						disabled={disabled}
					/>
				</label>
			</div>
		</>
	);
}

function Slider<FieldType>(props: SliderType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;

	const shown = props.shown ?? true;
	const required = (props.required ?? true) && shown;
	const min = props.min;
	const max = props.max;
	if ((props.required ?? true) && !shown) {
		console.error("Required and not shown for", name);
	}
	const disabled = props.disabled ?? false;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "center";
	const defaultValue = props.defaultValue;

	const slider = useRef(null);

	function handleChange(event: React.ChangeEvent): void {
		const target = event.target;

		assertInstanceOf(target, HTMLInputElement);

		const newVal = Utils.toNumber(target.value);

		onChange(newVal);
	}

	return (
		<>
			<div
				className="input input__slider"
				style={{
					display: shown ? "inherit" : "none",
				}}
			>
				<label
					style={{
						textAlign: align,
					}}
					htmlFor={name}
				>
					{title}
					<input
						ref={slider}
						type="range"
						id={name}
						name={name}
						defaultValue={defaultValue}
						min={min}
						max={max}
						onChange={handleChange}
						required={required}
						disabled={disabled}
					/>
				</label>
			</div>
		</>
	);
}

function normalizeOption(option: MultiTextSelectOption): NormalizedOption {
	if (typeof option === "string") {
		return { label: option, value: option };
	}
	return option;
}

function parseTagValues(raw: string | string[] | null | undefined): string[] {
	if (raw === null || raw === undefined) {
		return [];
	}
	const parts = Array.isArray(raw) ? raw.flatMap((item) => item.split(",")) : raw.split(",");
	const seen = new Set<string>();
	const result: string[] = [];

	for (const part of parts) {
		const trimmed = part.trim();
		if (trimmed === "") {
			continue;
		}
		const key = trimmed.toLowerCase();
		if (seen.has(key)) {
			continue;
		}
		seen.add(key);
		result.push(trimmed);
	}

	return result;
}

function MultiTextSelect<FieldType>(props: MultiTextSelectType<NoInfer<FieldType>>): React.ReactElement {
	const title = props.title;
	const name = props.name;
	const shown = props.shown ?? true;
	const required = (props.required ?? false) && shown;
	if (props.required && !shown) {
		console.error("Required and not shown for", name);
	}
	const message = props.message ?? "";
	const rawOptions = props.options ?? [];
	const placeholder = props.placeholder ?? "Type to add...";
	const allowCustom = props.allowCustom ?? true;
	const valueFormat = props.valueFormat ?? "csv";
	const disabled = props.disabled ?? false;
	const onChange = props.onChange ?? (() => {});
	const align = props.align ?? "left";
	const isControlled = props.value !== undefined;

	const fallbackId = useId();
	const inputId = name ?? fallbackId;
	const listboxId = `${inputId}-listbox`;

	const normalizedOptions = rawOptions.map(normalizeOption);
	const labelByValue = new Map<string, string>();
	const canonicalByKey = new Map<string, string>();
	for (const option of normalizedOptions) {
		const valueKey = option.value.toLowerCase();
		const labelKey = option.label.toLowerCase();
		labelByValue.set(valueKey, option.label);
		canonicalByKey.set(valueKey, option.value);
		if (!canonicalByKey.has(labelKey)) {
			canonicalByKey.set(labelKey, option.value);
		}
	}

	const [internalTags, setInternalTags] = useState<string[]>(() => parseTagValues(props.defaultValue));
	const [inputText, setInputText] = useState("");
	const [isOpen, setIsOpen] = useState(false);
	const [highlightedIndex, setHighlightedIndex] = useState(-1);

	const containerRef = useRef<HTMLDivElement>(null);
	const textInputRef = useRef<HTMLInputElement>(null);
	const hiddenInputRef = useRef<HTMLInputElement>(null);
	const defaultValueRef = useRef(props.defaultValue);
	defaultValueRef.current = props.defaultValue;
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;

	const tags = isControlled ? parseTagValues(props.value) : internalTags;
	const selectedKeys = new Set(tags.map((tag) => tag.toLowerCase()));

	useEffect(() => {
		const el = textInputRef.current;
		if (!el) {
			return;
		}
		if (required && tags.length === 0) {
			el.setCustomValidity(message || "Please add at least one item.");
		} else {
			el.setCustomValidity("");
		}
	}, [required, tags.length, message]);

	useEffect(() => {
		const hiddenInput = hiddenInputRef.current;
		if (!hiddenInput) {
			return;
		}

		function handleExternalSet(): void {
			const currentInput = hiddenInputRef.current;
			if (!currentInput) {
				return;
			}
			const parsed = parseTagValues(currentInput.value);
			if (!isControlled) {
				setInternalTags(parsed);
			}
			onChangeRef.current(parsed);
		}

		hiddenInput.addEventListener("form-value-change", handleExternalSet);

		const form = hiddenInput.form;
		function handleFormReset(): void {
			const resetTags = parseTagValues(defaultValueRef.current);
			if (!isControlled) {
				setInternalTags(resetTags);
			}
			setInputText("");
			setIsOpen(false);
			setHighlightedIndex(-1);
			onChangeRef.current(resetTags);
		}

		if (form) {
			form.addEventListener("reset", handleFormReset);
		}

		return () => {
			hiddenInput.removeEventListener("form-value-change", handleExternalSet);
			if (form) {
				form.removeEventListener("reset", handleFormReset);
			}
		};
	}, [isControlled]);

	const trimmedQuery = inputText.trim();
	const queryLower = trimmedQuery.toLowerCase();

	const filteredOptions = normalizedOptions.filter((option) => {
		if (selectedKeys.has(option.value.toLowerCase())) {
			return false;
		}
		if (queryLower === "") {
			return true;
		}
		return option.label.toLowerCase().includes(queryLower) || option.value.toLowerCase().includes(queryLower);
	});

	const canCreateCustom =
		allowCustom &&
		trimmedQuery !== "" &&
		!selectedKeys.has(queryLower) &&
		!canonicalByKey.has(queryLower);

	type DropdownItem =
		| { kind: "option"; label: string; value: string }
		| { kind: "create"; label: string; value: string };

	const dropdownItems: DropdownItem[] = filteredOptions.map((option) => ({
		kind: "option",
		label: option.label,
		value: option.value,
	}));

	if (canCreateCustom) {
		dropdownItems.push({
			kind: "create",
			label: `Add "${trimmedQuery}"`,
			value: trimmedQuery,
		});
	}

	const safeHighlightedIndex = highlightedIndex < dropdownItems.length ? highlightedIndex : -1;
	const showDropdown = isOpen && !disabled && dropdownItems.length > 0;

	function commitTags(nextTags: string[]): void {
		if (!isControlled) {
			setInternalTags(nextTags);
		}
		onChange(nextTags);
	}

	function addRawTags(rawInput: string): void {
		const incoming = parseTagValues(rawInput);
		if (incoming.length === 0) {
			return;
		}

		const nextTags = [...tags];
		const seen = new Set(selectedKeys);
		let changed = false;

		for (const item of incoming) {
			const key = item.toLowerCase();
			const canonical = canonicalByKey.get(key);
			if (canonical === undefined && !allowCustom) {
				continue;
			}
			const resolved = canonical ?? item;
			const resolvedKey = resolved.toLowerCase();
			if (seen.has(resolvedKey)) {
				continue;
			}
			seen.add(resolvedKey);
			nextTags.push(resolved);
			changed = true;
		}

		if (changed) {
			commitTags(nextTags);
		}
	}

	function removeTag(tagToRemove: string): void {
		if (disabled) {
			return;
		}
		const removeKey = tagToRemove.toLowerCase();
		const nextTags = tags.filter((tag) => tag.toLowerCase() !== removeKey);
		commitTags(nextTags);
	}

	function selectDropdownItem(item: DropdownItem): void {
		addRawTags(item.value);
		setInputText("");
		setHighlightedIndex(-1);
		textInputRef.current?.focus();
	}

	function handleInputChange(e: React.ChangeEvent<HTMLInputElement>): void {
		const raw = e.target.value;
		if (allowCustom && raw.includes(",")) {
			const parts = raw.split(",");
			const trailing = parts.pop() ?? "";
			addRawTags(parts.join(","));
			setInputText(trailing);
			setHighlightedIndex(-1);
			return;
		}
		setInputText(raw);
		setIsOpen(true);
		setHighlightedIndex(-1);
	}

	function handlePaste(e: React.ClipboardEvent<HTMLInputElement>): void {
		const pasted = e.clipboardData.getData("text");
		if (!pasted.includes(",")) {
			return;
		}
		e.preventDefault();
		addRawTags(`${inputText}${pasted}`);
		setInputText("");
		setHighlightedIndex(-1);
	}

	function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
		if (disabled) {
			return;
		}

		switch (e.key) {
			case "ArrowDown":
				e.preventDefault();
				if (isOpen) {
					if (dropdownItems.length > 0) {
						setHighlightedIndex((prev) => (prev + 1) % dropdownItems.length);
					}
				} else {
					setIsOpen(true);
					setHighlightedIndex(dropdownItems.length > 0 ? 0 : -1);
				}
				break;
			case "ArrowUp":
				e.preventDefault();
				if (isOpen) {
					if (dropdownItems.length > 0) {
						setHighlightedIndex((prev) => (prev <= 0 ? dropdownItems.length - 1 : prev - 1));
					}
				} else {
					setIsOpen(true);
					setHighlightedIndex(dropdownItems.length > 0 ? dropdownItems.length - 1 : -1);
				}
				break;
			case "Enter":
				if (showDropdown && safeHighlightedIndex >= 0) {
					e.preventDefault();
					selectDropdownItem(dropdownItems[safeHighlightedIndex]);
				} else if (trimmedQuery !== "") {
					e.preventDefault();
					if (allowCustom || canonicalByKey.has(queryLower)) {
						addRawTags(trimmedQuery);
						setInputText("");
						setHighlightedIndex(-1);
					} else if (showDropdown) {
						selectDropdownItem(dropdownItems[0]);
					}
				}
				break;
			case "Escape":
				if (isOpen) {
					e.preventDefault();
					setIsOpen(false);
					setHighlightedIndex(-1);
				}
				break;
			case "Backspace":
				if (inputText === "" && tags.length > 0) {
					removeTag(tags[tags.length - 1]);
				}
				break;
			default:
				break;
		}
	}

	function handleContainerBlur(e: React.FocusEvent<HTMLDivElement>): void {
		const nextFocused = e.relatedTarget;
		if (nextFocused instanceof Node && containerRef.current?.contains(nextFocused)) {
			return;
		}
		setIsOpen(false);
		setHighlightedIndex(-1);
	}

	return (
		<>
			<div
				className="input input__multitext"
				style={{
					textAlign: align,
					display: shown ? "inherit" : "none",
				}}
			>
				{title && (
					<label
						style={{
							textAlign: align,
						}}
						htmlFor={inputId}
					>
						{title}
					</label>
				)}
				<div className="multitext__wrapper" ref={containerRef} onBlur={handleContainerBlur}>
					<input
						ref={hiddenInputRef}
						type="hidden"
						name={name}
						value={tags.join(",")}
						data-value-format={valueFormat}
						disabled={disabled}
					/>
					<div
						className={disabled ? "multitext__control multitext__control--disabled" : "multitext__control"}
						onClick={() => {
							if (!disabled) {
								textInputRef.current?.focus();
								setIsOpen(true);
							}
						}}
					>
						{tags.map((tag) => {
							const displayLabel = labelByValue.get(tag.toLowerCase()) ?? tag;
							return (
								<span className="multitext__tag" key={tag.toLowerCase()}>
									<span className="multitext__tagLabel">{displayLabel}</span>
									{!disabled && (
										<button
											type="button"
											className="multitext__tagRemove"
											aria-label={`Remove ${displayLabel}`}
											onMouseDown={(e) => {
												e.preventDefault();
											}}
											onClick={(e) => {
												e.stopPropagation();
												removeTag(tag);
											}}
										>
											×
										</button>
									)}
								</span>
							);
						})}
						<input
							ref={textInputRef}
							id={inputId}
							type="text"
							className="multitext__input"
							value={inputText}
							placeholder={tags.length === 0 ? placeholder : ""}
							disabled={disabled}
							required={required && tags.length === 0}
							autoComplete="off"
							role="combobox"
							aria-expanded={showDropdown}
							aria-autocomplete="list"
							aria-controls={showDropdown ? listboxId : undefined}
							aria-activedescendant={
								showDropdown && safeHighlightedIndex >= 0
									? `${listboxId}-option-${safeHighlightedIndex}`
									: undefined
							}
							onFocus={() => {
								if (!disabled) {
									setIsOpen(true);
								}
							}}
							onChange={handleInputChange}
							onPaste={handlePaste}
							onKeyDown={handleKeyDown}
						/>
					</div>
					{showDropdown && (
						<div id={listboxId} role="listbox" className="multitext__dropdown">
							{dropdownItems.map((item, index) => {
								const isActive = index === safeHighlightedIndex;
								const optionClass = [
									"multitext__option",
									isActive ? "multitext__option--active" : "",
									item.kind === "create" ? "multitext__option--create" : "",
								]
									.filter(Boolean)
									.join(" ");
								return (
									<button
										key={`${item.kind}-${item.value.toLowerCase()}`}
										id={`${listboxId}-option-${index}`}
										type="button"
										role="option"
										aria-selected={isActive}
										className={optionClass}
										onMouseDown={(e) => {
											e.preventDefault();
										}}
										onMouseEnter={() => {
											setHighlightedIndex(index);
										}}
										onClick={() => {
											selectDropdownItem(item);
										}}
									>
										{item.label}
									</button>
								);
							})}
						</div>
					)}
				</div>
				<p className="message">{message}</p>
			</div>
		</>
	);
}

// TODO: investigate opitonal generics
// This was the best solution I had that could infer the key type qaq
function getFieldAccessor<FieldType>(): FormAccessorType<FieldType> {
	const accessor = {
		getFieldValue<K extends string & keyof FieldType>(id: K): FieldType[K] {
			const elements = document.querySelectorAll(`[name=${id}]`);

			if (!elements.length) {
				throw new Error(`Could not find element ${id}`);
			}

			try {
				if (elements.length === 1) {
					return getFieldValueSingleElement<K, FieldType>(elements[0]);
				} else {
					return getFieldValueMultipleElements<K, FieldType>(elements, id);
				}
			} catch (err) {
				console.error(`err=`, err);
				console.error(`id=`, id);
				console.error(`elements=`, elements);

				throw err;
			}
		},
		setFieldValue<K extends string & keyof FieldType>(id: K, newValue: FieldType[K]): void {
			const elements = document.querySelectorAll(`[name=${id}]`);

			if (!elements.length) {
				throw new Error(`Could not find element ${id}`);
			}

			try {
				if (elements.length === 1) {
					setFieldValueSingleElement(elements[0], newValue);
				} else {
					setFieldValueMultipleElements<K, FieldType>(elements, newValue, id);
				}
			} catch (err) {
				console.error(`err=`, err);
				console.error(`id=`, id);
				console.error(`newValue=`, newValue);
				console.error(`elements=`, elements);

				throw err;
			}
		},
		setFormValues(values: Partial<FieldType>): void {
			for (const [k, v] of Object.entries(values)) {
				type Key = string & keyof FieldType;

				accessor.setFieldValue(k as Key, v as FieldType[Key]);
			}
		},
		resetFields(): void {
			const form = document.querySelector("form");
			if (!form) {
				console.error(`No form: form=`, form);
				return;
			}
			form.reset();
		},
	};

	return accessor;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
function setFieldValueSingleElement<T>(element: Element, newValue: T): void {
	const tag = element.nodeName;

	switch (tag) {
		case "SELECT":
			assertInstanceOf(element, HTMLSelectElement);
			if (element.multiple) {
				for (const option of element) {
					option.selected = (newValue as unknown[]).indexOf(option.value) >= 0;
				}
			} else {
				assertString(newValue);
				element.value = newValue;
			}
			break;
		case "TEXTAREA":
			assertInstanceOf(element, HTMLTextAreaElement);
			assertString(newValue);
			element.value = newValue;
			break;
		case "INPUT":
			assertInstanceOf(element, HTMLInputElement);
			switch (element.type) {
				case "checkbox":
					assertBoolean(newValue);
					element.checked = newValue;
					break;
				case "number":
				case "range":
					assertNumber(newValue);
					element.value = newValue.toString();
					break;
				case "text":
					assertString(newValue);
					element.value = newValue;
					break;
				case "hidden":
					if (newValue === null || newValue === undefined) {
						element.value = "";
					} else if (Array.isArray(newValue)) {
						const values: string[] = [];
						for (const item of newValue) {
							assertString(item);
							values.push(item);
						}
						element.value = values.join(",");
					} else {
						assertString(newValue);
						element.value = newValue;
					}
					element.dispatchEvent(new Event("form-value-change"));
					break;
				default:
					throw new Error(`Could not use submit type ${element.type}`);
			}
			break;
		default:
			throw new Error(`Could not use element tag ${tag}`);
	}
}
function setFieldValueMultipleElements<K extends string & keyof FieldType, FieldType>(
	elementList: NodeListOf<Element>,
	newValue: FieldType[K],
	id: K,
): void {
	let done = false;

	for (const element of elementList) {
		const tag = element.nodeName;

		switch (tag) {
			case "INPUT":
				assertInstanceOf(element, HTMLInputElement);
				switch (element.type) {
					case "radio":
						assertString(newValue);
						if (newValue === element.value) {
							element.checked = true;
							done = true;
						} else {
							element.checked = false;
						}
						break;

					default:
						throw new Error(`Could not use submit type ${element.type}`);
				}
				break;
			default:
				throw new Error(`Could not use element tag ${tag}`);
		}
	}

	if (done) {
		return;
	}
	throw new Error(`Could not set value of ${id}`);
}
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters
function getFieldValueSingleElement<K extends string & keyof FieldType, FieldType>(element: Element): FieldType[K] {
	type ResultType = FieldType[K];

	const tag = element.nodeName;

	switch (tag) {
		case "SELECT":
			assertInstanceOf(element, HTMLSelectElement);
			if (element.multiple) {
				const options: string[] = [];
				for (const option of element.selectedOptions) {
					options.push(option.value);
				}
				return options as ResultType;
			} else {
				return element.value as ResultType;
			}
		case "TEXTAREA":
			assertInstanceOf(element, HTMLTextAreaElement);
			return element.value as ResultType;
		case "INPUT":
			assertInstanceOf(element, HTMLInputElement);
			switch (element.type) {
				case "checkbox":
					return element.checked as ResultType;
				case "number":
				case "range":
					return Number(element.value) as ResultType;
				case "text":
					return element.value as ResultType;
				case "hidden":
					if (element.dataset.valueFormat === "array") {
						return parseTagValues(element.value) as ResultType;
					}
					return element.value as ResultType;
				case "submit":
				default:
					throw new Error(`Could not use submit type ${element.type}`);
			}
		default:
			throw new Error(`Could not use element tag ${tag}`);
	}
}
function getFieldValueMultipleElements<K extends string & keyof FieldType, FieldType>(
	elementList: NodeListOf<Element>,
	id: K,
): FieldType[K] {
	type ResultType = FieldType[K];

	for (const element of elementList) {
		const tag = element.nodeName;

		switch (tag) {
			case "INPUT":
				assertInstanceOf(element, HTMLInputElement);
				switch (element.type) {
					case "radio": {
						if (element.checked) {
							const value = element.value;
							return value as ResultType;
						}
						break;
					}

					default:
						throw new Error(`Could not use submit type ${element.type}`);
				}
				break;
			default:
				throw new Error(`Could not use element tag ${tag}`);
		}
	}

	throw new Error(`Could not get value of ${id}`);
}

export { Input, NumberInput, Select, Checkbox, TextArea, Radio, Slider, MultiTextSelect };
export type { MultiTextSelectOption };
export { getFieldAccessor };
export default Form;
