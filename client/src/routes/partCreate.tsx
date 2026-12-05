import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../parts/header";
import { createPart } from "../utils/inventoryRequest.ts";
import { partInputError } from "../utils/inventoryValidate.ts";
import { escapeUnicode } from "../utils/utils.ts";
import type { PartInput } from "../types/inventory.ts";
import Form, { NumberInput, Select, Checkbox, Input, TextArea, getFieldAccessor, MultiTextSelect } from "../parts/formItems";

// TODO: Build this form with Form from ../parts/formItems.
// Required: subteam, name, description, quantity (0 is allowed), is_special (0 or 1).
// Optional: manufacturer_name, manufacturer, part_number, purchase_link, location, categories.
// categories is a comma-separated list of words. normalizePartInput() formats it.
// Each input writes into `part`. Submit runs partInputError(), then createPart(), then opens the new part.

function PartCreate(): React.ReactElement {

	const accessor = getFieldAccessor<PartInput>();

	const EMPTY_PART: PartInput = {
		subteam: "",
		name: "",
		manufacturer_name: null,
		part_number: null,
		manufacturer: null,
		categories: null,
		purchase_link: null,
		description: "",
		location: null,
		quantity: 0,
		is_special: 0,
	};

	const navigate = useNavigate();
	const [part] = useState<PartInput>(EMPTY_PART);
	const [error, setError] = useState("");

	useEffect(() => {
		document.title = "New Part";
	}, []);

	async function handleCreate(values: PartInput): Promise<void> {
		const nextPart: PartInput = {
			...EMPTY_PART,
			...values,
			is_special: values.is_special ? 1 : 0,
		};
		const message = partInputError(nextPart);
		if (message !== null) {
			setError(message);
			return;
		}
		try {
			const id = await createPart(nextPart);
			await navigate(`/part/${id}`);
		} catch (err: unknown) {
			if (err instanceof Error) {
				setError(err.message);
				return;
			}
			setError("Could not create the part.");
		}
	}

	function partDetails(): React.ReactElement {
		type FieldType = PartInput;
		const Categories: string[] = []

		// dropdown options here

		return (
			<>
				<h2>Part Details</h2>

				<Input<FieldType>
					title="Part Name"
					name="name"
					message="Please input the name of the part"
					align="left"
					required
				/>
				<Input<FieldType>
					title="Manufacturer Given Name"
					name="manufacturer_name"
					align="left"
					required={false}
				/>
				<Input<FieldType>
					title="Manufacturer"
					name="manufacturer"
					align="left"
					required={false}
				/>
				<Input<FieldType>
					title="Part Number"
					name="part_number"
					align="left"
					required
				/>
				<Input<FieldType>
					title="Part Subteam"
					name="subteam"
					align="left"
				/>
				<MultiTextSelect<FieldType>
					title="Categories"
					name="categories"
					options={Categories}
					align="left"
					/>
				<Input<FieldType>
					title="Purchase Link"
					name="purchase_link"
					align="left"
					required={false}
				/>
				<TextArea<FieldType>
					title="Description"
					name="description"
					message="Please describe the part so that I know what it does!"
					align="left"
				/>
				<TextArea<FieldType>
					title="Part is stored at.."
					name="location"
					align="left"
					required={false}
				/>
				<NumberInput<FieldType>
					title="Part Quantity"
					name="quantity"
				/>
				<Checkbox<FieldType>
					title="Special Part Type"
					name="is_special"
				/>
			</>
		)

		
	}

	return (
		<>
			<Header name="New Part" back="#/" />
			<Form<PartInput>
				accessor={accessor}
				onFinish={handleCreate}
					onFinishFailed={(_values, errorFields) => {
						// TOOD: Implement

						const errorMessage = Object.entries(errorFields)
							.map((x) => x[0])
							.join("\n");
						window.alert(errorMessage);
					}}
				>
			{partDetails()}
			{error === "" ? null : <p>{error}</p>}
			<button type="submit" className="submitButton">
					Submit
				</button>
			</Form>
		</>
	);
}

export default PartCreate;
