
import { useEffect } from "react";
import Header from "../parts/header";

type Props = {
	title: string;
};

function PartLookup(props: Props): React.ReactElement {
	useEffect(() => {
		document.title = props.title;
	}, [props.title]);

	return (
		<>
			<Header name="Part Lookup" back="#/" />
		</>
	);
}

export default PartLookup;