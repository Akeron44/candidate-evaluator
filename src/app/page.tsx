import EvaluationForm from "./components/EvaluationForm";


export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center rounded-3xl py-2">
    <main className="max-w-2xl mx-auto mt-12">
      <EvaluationForm />
    </main>
  </div>
  );
}
